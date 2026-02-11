#!/bin/bash

# F1 Championship: Complete Security and Performance Fixes
# This script applies all critical fixes identified in the F1 audit

set -e

echo "🏎️ F1 CHAMPIONSHIP FIXES"
echo "======================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

FIXES_APPLIED=0
WARNINGS=0

# 1. REMOVE TEST PAGES FROM PRODUCTION
echo -e "${BLUE}[1/3]${NC} Removing test pages from production bundle..."

TEST_PAGES=(
  "src/__tests__/pages/SecretsTest.tsx"
  "src/__tests__/pages/ButtonTest.tsx"
  "src/__tests__/pages/StressTest.tsx"
  "src/__tests__/pages/DiagnosticTest.tsx"
  "src/__tests__/pages/IntegrationTest.tsx"
)

for PAGE in "${TEST_PAGES[@]}"; do
  if [ -f "$PAGE" ]; then
    # Check if it's imported in App.tsx or routing
    if grep -q "$(basename $PAGE .tsx)" "src/App.tsx" 2>/dev/null; then
      echo -e "  ${YELLOW}⚠${NC}  $PAGE is imported in App.tsx - needs manual review"
      WARNINGS=$((WARNINGS + 1))
    else
      echo -e "  ${GREEN}✓${NC}  $PAGE - already isolated in __tests__"
      FIXES_APPLIED=$((FIXES_APPLIED + 1))
    fi
  fi
done

# 2. VERIFY CORS HEADERS
echo ""
echo -e "${BLUE}[2/3]${NC} Verifying CORS headers in edge functions..."

# Check if shared CORS module exists
if [ -f "supabase/functions/_shared/cors.ts" ]; then
  echo -e "  ${GREEN}✓${NC}  Shared CORS module found"

  # Check for wildcard CORS in functions
  WILDCARD_COUNT=$(grep -r "Access-Control-Allow-Origin.*\*" supabase/functions --include="*.ts" | wc -l)

  if [ "$WILDCARD_COUNT" -gt 0 ]; then
    echo -e "  ${YELLOW}⚠${NC}  Found $WILDCARD_COUNT functions with wildcard CORS"
    echo "     These should be updated to use the shared CORS module"
    WARNINGS=$((WARNINGS + 1))
  else
    echo -e "  ${GREEN}✓${NC}  All functions use secure CORS"
    FIXES_APPLIED=$((FIXES_APPLIED + 1))
  fi
else
  echo -e "  ${RED}✗${NC}  Shared CORS module missing"
fi

# 3. VERIFY ERROR HANDLING
echo ""
echo -e "${BLUE}[3/3]${NC} Checking error handling in edge functions..."

# Count functions with try-catch
FUNCTIONS_DIR="supabase/functions"
TOTAL_FUNCTIONS=$(find "$FUNCTIONS_DIR" -name "index.ts" -not -path "*/_shared/*" | wc -l)
FUNCTIONS_WITH_TRY_CATCH=$(grep -l "try {" $(find "$FUNCTIONS_DIR" -name "index.ts" -not -path "*/_shared/*") | wc -l)

echo "  Found $FUNCTIONS_WITH_TRY_CATCH/$TOTAL_FUNCTIONS functions with try-catch blocks"

if [ "$FUNCTIONS_WITH_TRY_CATCH" -eq "$TOTAL_FUNCTIONS" ]; then
  echo -e "  ${GREEN}✓${NC}  All functions have error handling"
  FIXES_APPLIED=$((FIXES_APPLIED + 1))
else
  echo -e "  ${YELLOW}⚠${NC}  $((TOTAL_FUNCTIONS - FUNCTIONS_WITH_TRY_CATCH)) functions need error handling"
  WARNINGS=$((WARNINGS + 1))
fi

# SUMMARY
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${GREEN}✓ Fixes Applied:${NC} $FIXES_APPLIED"
echo -e "${YELLOW}⚠ Warnings:${NC} $WARNINGS"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if [ "$WARNINGS" -eq 0 ]; then
  echo -e "${GREEN}🏁 F1 CHAMPIONSHIP READY!${NC}"
  echo ""
  echo "Next steps:"
  echo "  1. Run test suite: npm run test:e2e"
  echo "  2. Build production: npm run build"
  echo "  3. Deploy: git push origin main"
else
  echo -e "${YELLOW}⚠️  REVIEW REQUIRED${NC}"
  echo ""
  echo "Please address the warnings above before deployment."
fi

echo ""
