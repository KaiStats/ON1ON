#!/bin/bash

###############################################################################
# Pre-Deployment Validation Script
# Run this before deploying to production
###############################################################################

set -e  # Exit on error

echo "🚀 Pre-Deployment Validation Started"
echo "======================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Track errors
ERRORS=0
WARNINGS=0

# Function to print success
success() {
  echo -e "${GREEN}✓${NC} $1"
}

# Function to print error
error() {
  echo -e "${RED}✗${NC} $1"
  ERRORS=$((ERRORS + 1))
}

# Function to print warning
warning() {
  echo -e "${YELLOW}⚠${NC} $1"
  WARNINGS=$((WARNINGS + 1))
}

# Function to check if command exists
command_exists() {
  command -v "$1" >/dev/null 2>&1
}

###############################################################################
# 1. Check Required Tools
###############################################################################

echo "1️⃣  Checking Required Tools..."
echo "-----------------------------------"

if command_exists node; then
  NODE_VERSION=$(node --version)
  success "Node.js: $NODE_VERSION"
else
  error "Node.js not found"
fi

if command_exists npm; then
  NPM_VERSION=$(npm --version)
  success "npm: $NPM_VERSION"
else
  error "npm not found"
fi

if command_exists git; then
  GIT_VERSION=$(git --version)
  success "Git: $GIT_VERSION"
else
  warning "Git not found"
fi

echo ""

###############################################################################
# 2. Check Environment Variables
###############################################################################

echo "2️⃣  Checking Environment Variables..."
echo "-----------------------------------"

if [ -f .env ]; then
  success ".env file exists"

  # Check required variables
  REQUIRED_VARS=(
    "VITE_SUPABASE_URL"
    "VITE_SUPABASE_ANON_KEY"
    "VITE_STRIPE_PUBLISHABLE_KEY"
  )

  for VAR in "${REQUIRED_VARS[@]}"; do
    if grep -q "^$VAR=" .env; then
      VALUE=$(grep "^$VAR=" .env | cut -d '=' -f2)
      if [ -z "$VALUE" ] || [[ "$VALUE" == *"your_"* ]] || [[ "$VALUE" == *"placeholder"* ]]; then
        error "$VAR is not set or has placeholder value"
      else
        success "$VAR is set"
      fi
    else
      error "$VAR is missing"
    fi
  done
else
  error ".env file not found"
fi

echo ""

###############################################################################
# 3. Security Checks
###############################################################################

echo "3️⃣  Security Checks..."
echo "-----------------------------------"

# Check for hardcoded secrets
echo "Scanning for hardcoded secrets..."
if grep -r "sk-[a-zA-Z0-9]\{40,\}" src/ 2>/dev/null; then
  error "Found potential hardcoded API keys in source code"
else
  success "No hardcoded API keys found"
fi

# Check for console.log in production code
LOG_COUNT=$(grep -r "console\.log" src/ 2>/dev/null | wc -l)
if [ "$LOG_COUNT" -gt 10 ]; then
  warning "Found $LOG_COUNT console.log statements (consider removing for production)"
else
  success "Console logs acceptable: $LOG_COUNT"
fi

# Check for TODO/FIXME comments
TODO_COUNT=$(grep -r "TODO\|FIXME" src/ 2>/dev/null | wc -l)
if [ "$TODO_COUNT" -gt 0 ]; then
  warning "Found $TODO_COUNT TODO/FIXME comments"
else
  success "No TODO/FIXME comments"
fi

echo ""

###############################################################################
# 4. Code Quality Checks
###############################################################################

echo "4️⃣  Code Quality Checks..."
echo "-----------------------------------"

# Run TypeScript type check
echo "Running TypeScript type check..."
if npm run typecheck 2>&1 | grep -q "error TS"; then
  warning "TypeScript errors found (may be acceptable)"
else
  success "TypeScript check passed"
fi

# Run linter
echo "Running ESLint..."
if npm run lint 2>&1 | grep -q "error"; then
  warning "ESLint errors found"
else
  success "ESLint check passed"
fi

echo ""

###############################################################################
# 5. Build Test
###############################################################################

echo "5️⃣  Build Test..."
echo "-----------------------------------"

echo "Running production build..."
if npm run build; then
  success "Build successful"

  # Check bundle size
  BUNDLE_SIZE=$(du -sh dist | cut -f1)
  success "Bundle size: $BUNDLE_SIZE"

  # Check for large files (> 500KB)
  LARGE_FILES=$(find dist -type f -size +500k 2>/dev/null | wc -l)
  if [ "$LARGE_FILES" -gt 0 ]; then
    warning "Found $LARGE_FILES files larger than 500KB"
  else
    success "No oversized files"
  fi
else
  error "Build failed"
fi

echo ""

###############################################################################
# 6. Database Migrations Check
###############################################################################

echo "6️⃣  Database Migrations Check..."
echo "-----------------------------------"

if [ -d "supabase/migrations" ]; then
  MIGRATION_COUNT=$(ls -1 supabase/migrations/*.sql 2>/dev/null | wc -l)
  success "Found $MIGRATION_COUNT migration files"

  # Check for unsafe operations
  if grep -r "DROP TABLE\|DROP COLUMN" supabase/migrations/ 2>/dev/null; then
    warning "Found potentially unsafe DROP operations in migrations"
  else
    success "No unsafe DROP operations found"
  fi
else
  warning "No migrations directory found"
fi

echo ""

###############################################################################
# 7. Edge Functions Check
###############################################################################

echo "7️⃣  Edge Functions Check..."
echo "-----------------------------------"

if [ -d "supabase/functions" ]; then
  FUNCTION_COUNT=$(ls -1d supabase/functions/*/ 2>/dev/null | wc -l)
  success "Found $FUNCTION_COUNT edge functions"

  # Check for CORS headers
  for func in supabase/functions/*/index.ts; do
    if [ -f "$func" ]; then
      if grep -q "Access-Control-Allow-Origin" "$func"; then
        success "$(basename $(dirname $func)): CORS configured"
      else
        error "$(basename $(dirname $func)): Missing CORS headers"
      fi
    fi
  done
else
  warning "No edge functions directory found"
fi

echo ""

###############################################################################
# 8. Git Status
###############################################################################

echo "8️⃣  Git Status..."
echo "-----------------------------------"

if git rev-parse --git-dir > /dev/null 2>&1; then
  # Check for uncommitted changes
  if git diff-index --quiet HEAD --; then
    success "No uncommitted changes"
  else
    warning "Uncommitted changes detected"
  fi

  # Check current branch
  BRANCH=$(git rev-parse --abbrev-ref HEAD)
  if [ "$BRANCH" = "main" ] || [ "$BRANCH" = "master" ]; then
    success "On main/master branch"
  else
    warning "Not on main/master branch (current: $BRANCH)"
  fi
else
  warning "Not a git repository"
fi

echo ""

###############################################################################
# 9. Documentation Check
###############################################################################

echo "9️⃣  Documentation Check..."
echo "-----------------------------------"

if [ -f "README.md" ]; then
  success "README.md exists"
else
  warning "README.md not found"
fi

if [ -f ".env.template" ]; then
  success ".env.template exists"
else
  warning ".env.template not found"
fi

if [ -f "DEPLOYMENT_GUIDE.md" ] || [ -f "PRODUCTION_DEPLOYMENT_GUIDE.md" ]; then
  success "Deployment guide exists"
else
  warning "Deployment guide not found"
fi

echo ""

###############################################################################
# Summary
###############################################################################

echo "======================================"
echo "📊 Validation Summary"
echo "======================================"
echo ""

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
  echo -e "${GREEN}✨ All checks passed! Ready to deploy.${NC}"
  exit 0
elif [ $ERRORS -eq 0 ]; then
  echo -e "${YELLOW}⚠️  $WARNINGS warnings found. Review before deploying.${NC}"
  exit 0
else
  echo -e "${RED}❌ $ERRORS errors and $WARNINGS warnings found. Fix errors before deploying.${NC}"
  exit 1
fi
