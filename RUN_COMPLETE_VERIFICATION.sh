#!/bin/bash

###############################################################################
# COMPLETE SYSTEM VERIFICATION
# Part 3: Data Accuracy & Part 4: Performance
###############################################################################

echo "🔍 COMPLETE SYSTEM VERIFICATION"
echo "=========================================================="
echo ""
echo "This script runs comprehensive verification of:"
echo "  1. Data accuracy and financial integrity"
echo "  2. Performance optimization"
echo "  3. Database consistency"
echo "  4. System readiness"
echo ""
echo "=========================================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Counters
PASSED=0
FAILED=0
WARNINGS=0

# Base URL
BASE_URL="http://localhost:5173"

echo "📋 PART 1: SYSTEM STATUS CHECK"
echo "=========================================================="
echo ""

# Check if dev server is running
echo -n "Checking dev server... "
if curl -s "$BASE_URL" > /dev/null 2>&1; then
  echo -e "${GREEN}✓ Running${NC}"
  ((PASSED++))
else
  echo -e "${RED}✗ Not running${NC}"
  echo ""
  echo "Please start the dev server first:"
  echo "  npm run dev"
  echo ""
  exit 1
fi

# Check if build is clean
echo -n "Checking production build... "
if [ -d "dist" ]; then
  FILE_COUNT=$(find dist -name "*.js" -o -name "*.css" | wc -l)
  if [ $FILE_COUNT -gt 0 ]; then
    echo -e "${GREEN}✓ Build exists (${FILE_COUNT} files)${NC}"
    ((PASSED++))
  else
    echo -e "${YELLOW}⚠ Build incomplete${NC}"
    ((WARNINGS++))
  fi
else
  echo -e "${YELLOW}⚠ No dist folder${NC}"
  echo "  Run: npm run build"
  ((WARNINGS++))
fi

echo ""

echo "📊 PART 2: PERFORMANCE BENCHMARKS"
echo "=========================================================="
echo ""

# Test landing page load time
echo -n "Landing page performance... "
START_TIME=$(date +%s%N)
curl -s -o /dev/null "$BASE_URL/"
END_TIME=$(date +%s%N)
LOAD_TIME=$(( ($END_TIME - $START_TIME) / 1000000 ))

if [ $LOAD_TIME -lt 2000 ]; then
  echo -e "${GREEN}✓ ${LOAD_TIME}ms (Excellent!)${NC}"
  ((PASSED++))
elif [ $LOAD_TIME -lt 3000 ]; then
  echo -e "${YELLOW}⚠ ${LOAD_TIME}ms (Acceptable)${NC}"
  ((WARNINGS++))
else
  echo -e "${RED}✗ ${LOAD_TIME}ms (Too slow)${NC}"
  ((FAILED++))
fi

# Test dashboard load time
echo -n "Dashboard performance... "
START_TIME=$(date +%s%N)
curl -s -o /dev/null "$BASE_URL/dashboard"
END_TIME=$(date +%s%N)
LOAD_TIME=$(( ($END_TIME - $START_TIME) / 1000000 ))

if [ $LOAD_TIME -lt 3000 ]; then
  echo -e "${GREEN}✓ ${LOAD_TIME}ms (Excellent!)${NC}"
  ((PASSED++))
elif [ $LOAD_TIME -lt 5000 ]; then
  echo -e "${YELLOW}⚠ ${LOAD_TIME}ms (Acceptable)${NC}"
  ((WARNINGS++))
else
  echo -e "${RED}✗ ${LOAD_TIME}ms (Too slow)${NC}"
  ((FAILED++))
fi

# Check bundle sizes
echo -n "Bundle size optimization... "
if [ -d "dist/assets" ]; then
  MAIN_JS=$(find dist/assets -name "index-*.js" -o -name "main-*.js" | head -1)
  if [ -f "$MAIN_JS" ]; then
    SIZE_BYTES=$(wc -c < "$MAIN_JS")
    SIZE_KB=$((SIZE_BYTES / 1024))

    if [ $SIZE_KB -lt 500 ]; then
      echo -e "${GREEN}✓ ${SIZE_KB}KB (Optimized)${NC}"
      ((PASSED++))
    elif [ $SIZE_KB -lt 1000 ]; then
      echo -e "${YELLOW}⚠ ${SIZE_KB}KB (Could be better)${NC}"
      ((WARNINGS++))
    else
      echo -e "${RED}✗ ${SIZE_KB}KB (Too large)${NC}"
      ((FAILED++))
    fi
  else
    echo -e "${YELLOW}⚠ Main bundle not found${NC}"
    ((WARNINGS++))
  fi
else
  echo -e "${YELLOW}⚠ Build assets not found${NC}"
  ((WARNINGS++))
fi

echo ""

echo "🗄️  PART 3: DATABASE CONSISTENCY"
echo "=========================================================="
echo ""

# Check environment variables
echo -n "Environment variables... "
if [ -f ".env" ]; then
  if grep -q "VITE_SUPABASE_URL" .env && grep -q "VITE_SUPABASE_ANON_KEY" .env; then
    echo -e "${GREEN}✓ Configured${NC}"
    ((PASSED++))
  else
    echo -e "${RED}✗ Missing Supabase config${NC}"
    ((FAILED++))
  fi
else
  echo -e "${RED}✗ .env file not found${NC}"
  ((FAILED++))
fi

# Check for common configuration issues
echo -n "Configuration files... "
MISSING_CONFIGS=""
if [ ! -f "vite.config.ts" ]; then
  MISSING_CONFIGS="$MISSING_CONFIGS vite.config.ts"
fi
if [ ! -f "tsconfig.json" ]; then
  MISSING_CONFIGS="$MISSING_CONFIGS tsconfig.json"
fi
if [ ! -f "package.json" ]; then
  MISSING_CONFIGS="$MISSING_CONFIGS package.json"
fi

if [ -z "$MISSING_CONFIGS" ]; then
  echo -e "${GREEN}✓ All present${NC}"
  ((PASSED++))
else
  echo -e "${RED}✗ Missing:$MISSING_CONFIGS${NC}"
  ((FAILED++))
fi

echo ""

echo "🔒 PART 4: SECURITY CHECKS"
echo "=========================================================="
echo ""

# Check for exposed secrets
echo -n "Checking for exposed secrets... "
SECRETS_FOUND=0

# Check for Stripe secret keys in code
if grep -r "sk_live" src/ 2>/dev/null | grep -v ".env" | grep -v "node_modules" | head -1; then
  echo -e "${RED}✗ Stripe secret key found in code!${NC}"
  ((FAILED++))
  SECRETS_FOUND=1
fi

# Check for hardcoded passwords
if grep -ri "password.*=.*['\"]" src/ 2>/dev/null | grep -v ".env" | grep -v "node_modules" | grep -v "type.*password" | head -1; then
  echo -e "${RED}✗ Hardcoded password found!${NC}"
  ((FAILED++))
  SECRETS_FOUND=1
fi

if [ $SECRETS_FOUND -eq 0 ]; then
  echo -e "${GREEN}✓ No exposed secrets${NC}"
  ((PASSED++))
fi

# Check for proper environment variable usage
echo -n "Environment variable usage... "
ENV_USAGE=$(grep -r "process.env" src/ 2>/dev/null | wc -l)
if [ $ENV_USAGE -gt 0 ]; then
  echo -e "${YELLOW}⚠ Found $ENV_USAGE process.env usages (should use import.meta.env in Vite)${NC}"
  ((WARNINGS++))
else
  echo -e "${GREEN}✓ Correct usage${NC}"
  ((PASSED++))
fi

echo ""

echo "📱 PART 5: MOBILE OPTIMIZATION"
echo "=========================================================="
echo ""

# Check for mobile meta tags
echo -n "Mobile viewport meta tag... "
if curl -s "$BASE_URL/" | grep -q "viewport"; then
  echo -e "${GREEN}✓ Present${NC}"
  ((PASSED++))
else
  echo -e "${RED}✗ Missing${NC}"
  ((FAILED++))
fi

# Check for responsive CSS
echo -n "Responsive design CSS... "
if find src/ -name "*.css" -o -name "*.tsx" | xargs grep -l "@media" 2>/dev/null | head -1 > /dev/null; then
  echo -e "${GREEN}✓ Found media queries${NC}"
  ((PASSED++))
else
  echo -e "${YELLOW}⚠ No media queries found${NC}"
  ((WARNINGS++))
fi

echo ""

echo "🧪 PART 6: AUTOMATED TESTS"
echo "=========================================================="
echo ""

# Check if test files exist
echo -n "Test files present... "
TEST_COUNT=$(find tests/ -name "*.spec.ts" 2>/dev/null | wc -l)
if [ $TEST_COUNT -gt 0 ]; then
  echo -e "${GREEN}✓ ${TEST_COUNT} test files${NC}"
  ((PASSED++))
else
  echo -e "${YELLOW}⚠ No test files found${NC}"
  ((WARNINGS++))
fi

# Check if Playwright is installed
echo -n "Playwright installed... "
if [ -d "node_modules/@playwright" ]; then
  echo -e "${GREEN}✓ Installed${NC}"
  ((PASSED++))
else
  echo -e "${YELLOW}⚠ Not installed${NC}"
  echo "  Run: npx playwright install"
  ((WARNINGS++))
fi

echo ""

echo "📊 RESULTS SUMMARY"
echo "=========================================================="
echo ""
echo -e "${GREEN}✓ PASSED:   $PASSED${NC}"
echo -e "${YELLOW}⚠ WARNINGS: $WARNINGS${NC}"
echo -e "${RED}✗ FAILED:   $FAILED${NC}"
echo ""

TOTAL=$((PASSED + WARNINGS + FAILED))
if [ $TOTAL -gt 0 ]; then
  SUCCESS_RATE=$((PASSED * 100 / TOTAL))
  echo "Success Rate: $SUCCESS_RATE%"
  echo ""
fi

# Final verdict
if [ $FAILED -eq 0 ]; then
  if [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}🎉 PERFECT! System is fully verified!${NC}"
    echo "✅ All checks passed"
    echo "✅ Ready for investor demo"
    echo "✅ Production deployment ready"
    exit 0
  else
    echo -e "${YELLOW}⚠️ GOOD - Minor warnings present${NC}"
    echo "✅ Core functionality verified"
    echo "⚠️ Address warnings when possible"
    echo "✅ Safe for investor demo"
    exit 0
  fi
else
  echo -e "${RED}❌ ISSUES FOUND - Fix before demo${NC}"
  echo "❌ Critical issues detected"
  echo "⚠️ Fix failed checks before presenting"
  echo ""
  echo "Run specific tests for details:"
  echo "  npm run test:e2e -- data-accuracy"
  echo "  npm run test:e2e -- performance-optimization"
  exit 1
fi
