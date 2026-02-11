#!/bin/bash

###############################################################################
# PRE-DEMO AUDIT SCRIPT
# Run this 48 hours before any investor meeting
###############################################################################

echo "🔍 PRE-DEMO AUDIT - 48 HOUR VERIFICATION"
echo "=========================================================="
echo ""
echo "This script identifies critical issues that would impact"
echo "your investor demo. Fix any failures before demo day!"
echo ""
echo "=========================================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# Counters
SHOWSTOPPERS=0
HIGH_PRIORITY=0
MEDIUM_PRIORITY=0
PASSED=0

echo "📋 PHASE 1: ENVIRONMENT CHECK"
echo "=========================================================="
echo ""

# Check if dev server is running
echo -n "Dev server status... "
if curl -s http://localhost:5173 > /dev/null 2>&1; then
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

# Check if Playwright is installed
echo -n "Playwright installed... "
if [ -d "node_modules/@playwright" ]; then
  echo -e "${GREEN}✓ Installed${NC}"
  ((PASSED++))
else
  echo -e "${RED}✗ Not installed${NC}"
  echo ""
  echo "Please install Playwright:"
  echo "  npx playwright install"
  echo ""
  exit 1
fi

# Check if build is clean
echo -n "Production build status... "
if npm run build > /tmp/build-output.txt 2>&1; then
  echo -e "${GREEN}✓ Clean build${NC}"
  ((PASSED++))
else
  echo -e "${RED}✗ Build has errors${NC}"
  echo "Check build output: /tmp/build-output.txt"
  ((SHOWSTOPPERS++))
fi

echo ""
echo "📋 PHASE 2: CRITICAL FIXES AUDIT"
echo "=========================================================="
echo ""

# Run critical fixes audit
npx playwright test tests/e2e/critical-fixes-audit.spec.ts --reporter=list > /tmp/audit-output.txt 2>&1

AUDIT_EXIT_CODE=$?

# Parse output for issues
if [ $AUDIT_EXIT_CODE -eq 0 ]; then
  echo -e "${GREEN}✅ ALL CRITICAL TESTS PASSED${NC}"
  echo ""
else
  echo -e "${YELLOW}⚠️ SOME TESTS NEED ATTENTION${NC}"
  echo ""
  echo "Review detailed output:"
  cat /tmp/audit-output.txt | grep -E "(CRITICAL|HIGH|MEDIUM|SHOWSTOPPER)" || true
  echo ""
fi

echo ""
echo "📋 PHASE 3: PERFORMANCE CHECK"
echo "=========================================================="
echo ""

# Quick performance test
echo -n "Landing page load time... "
START_TIME=$(date +%s%3N)
curl -s http://localhost:5173 > /dev/null 2>&1
END_TIME=$(date +%s%3N)
LOAD_TIME=$((END_TIME - START_TIME))

if [ $LOAD_TIME -lt 2000 ]; then
  echo -e "${GREEN}✓ ${LOAD_TIME}ms (Excellent)${NC}"
  ((PASSED++))
elif [ $LOAD_TIME -lt 3000 ]; then
  echo -e "${YELLOW}⚠ ${LOAD_TIME}ms (Acceptable)${NC}"
  ((MEDIUM_PRIORITY++))
else
  echo -e "${RED}✗ ${LOAD_TIME}ms (Too slow)${NC}"
  ((HIGH_PRIORITY++))
fi

echo ""
echo "📋 PHASE 4: DEMO SCENARIO CHECK"
echo "=========================================================="
echo ""

# Run investor demo scenarios
echo "Running investor demo scenarios..."
npx playwright test tests/e2e/investor-demo-scenarios.spec.ts --grep "Pre-Demo Verification" --reporter=line > /tmp/demo-output.txt 2>&1

DEMO_EXIT_CODE=$?

if [ $DEMO_EXIT_CODE -eq 0 ]; then
  echo -e "${GREEN}✅ DEMO SCENARIOS PASSED${NC}"
  ((PASSED++))
else
  echo -e "${YELLOW}⚠️ DEMO SCENARIOS NEED REVIEW${NC}"
  echo "Check: /tmp/demo-output.txt"
  ((HIGH_PRIORITY++))
fi

echo ""
echo "📋 PHASE 5: SECURITY SCAN"
echo "=========================================================="
echo ""

# Check for obvious security issues
echo -n "Checking for exposed secrets... "
if grep -r "API_KEY\|SECRET\|PASSWORD" src/ --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" | grep -v "VITE_" | grep -v "import" > /dev/null 2>&1; then
  echo -e "${RED}✗ Potential secrets in code${NC}"
  ((SHOWSTOPPERS++))
else
  echo -e "${GREEN}✓ No exposed secrets${NC}"
  ((PASSED++))
fi

echo -n "Checking npm audit... "
npm audit --audit-level=high > /tmp/npm-audit.txt 2>&1
if [ $? -eq 0 ]; then
  echo -e "${GREEN}✓ No high vulnerabilities${NC}"
  ((PASSED++))
else
  echo -e "${YELLOW}⚠ Vulnerabilities found${NC}"
  echo "Run: npm audit fix"
  ((MEDIUM_PRIORITY++))
fi

echo ""
echo "📋 PHASE 6: CONTENT REVIEW"
echo "=========================================================="
echo ""

# Check for placeholder content
echo -n "Checking for placeholder text... "
if grep -r "lorem ipsum\|TODO\|FIXME\|placeholder" src/ --include="*.tsx" --include="*.ts" | grep -v "node_modules" | head -5 > /tmp/placeholders.txt 2>&1; then
  PLACEHOLDER_COUNT=$(wc -l < /tmp/placeholders.txt)
  if [ $PLACEHOLDER_COUNT -gt 5 ]; then
    echo -e "${YELLOW}⚠ ${PLACEHOLDER_COUNT} placeholders found${NC}"
    ((MEDIUM_PRIORITY++))
  else
    echo -e "${GREEN}✓ Minimal placeholders${NC}"
    ((PASSED++))
  fi
else
  echo -e "${GREEN}✓ No placeholders${NC}"
  ((PASSED++))
fi

echo ""
echo "=========================================================="
echo "📊 AUDIT SUMMARY"
echo "=========================================================="
echo ""

# Calculate readiness score
TOTAL_CHECKS=$((SHOWSTOPPERS + HIGH_PRIORITY + MEDIUM_PRIORITY + PASSED))
if [ $TOTAL_CHECKS -eq 0 ]; then
  TOTAL_CHECKS=1
fi
SCORE=$((PASSED * 100 / TOTAL_CHECKS))

echo -e "${BOLD}Demo Readiness Score: ${SCORE}%${NC}"
echo ""

if [ $SHOWSTOPPERS -gt 0 ]; then
  echo -e "${RED}🚨 SHOWSTOPPERS: ${SHOWSTOPPERS}${NC}"
  echo "   These MUST be fixed before demo!"
  echo ""
fi

if [ $HIGH_PRIORITY -gt 0 ]; then
  echo -e "${YELLOW}⚠️  HIGH PRIORITY: ${HIGH_PRIORITY}${NC}"
  echo "   Fix these today"
  echo ""
fi

if [ $MEDIUM_PRIORITY -gt 0 ]; then
  echo -e "${BLUE}ℹ️  MEDIUM PRIORITY: ${MEDIUM_PRIORITY}${NC}"
  echo "   Fix these this week"
  echo ""
fi

echo -e "${GREEN}✅ PASSED: ${PASSED}${NC}"
echo ""

echo "=========================================================="
echo "📋 NEXT STEPS"
echo "=========================================================="
echo ""

if [ $SHOWSTOPPERS -gt 0 ]; then
  echo -e "${RED}${BOLD}⛔ NOT READY FOR DEMO${NC}"
  echo ""
  echo "Critical issues must be resolved first:"
  echo "  1. Review test output above"
  echo "  2. Fix all SHOWSTOPPER issues"
  echo "  3. Re-run this audit"
  echo ""
  exit 1
elif [ $SCORE -lt 75 ]; then
  echo -e "${YELLOW}${BOLD}⚠️  DEMO AT RISK${NC}"
  echo ""
  echo "Address high priority issues before demo:"
  echo "  1. Review detailed output files"
  echo "  2. Fix high priority issues"
  echo "  3. Re-run audit to verify"
  echo ""
  exit 1
elif [ $SCORE -lt 90 ]; then
  echo -e "${BLUE}${BOLD}✅ DEMO READY (WITH CAUTION)${NC}"
  echo ""
  echo "You can proceed with demo, but consider:"
  echo "  1. Review medium priority issues"
  echo "  2. Practice demo flow 3-5 times"
  echo "  3. Prepare for tough questions"
  echo ""
  echo "Next: Read INVESTOR_DEMO_PREPARATION_GUIDE.md"
  echo ""
else
  echo -e "${GREEN}${BOLD}🎉 DEMO READY!${NC}"
  echo ""
  echo "Your platform is in excellent shape!"
  echo ""
  echo "Final preparation:"
  echo "  1. ✅ Read INVESTOR_DEMO_PREPARATION_GUIDE.md"
  echo "  2. ✅ Practice demo 3-5 times"
  echo "  3. ✅ Prepare demo accounts with data"
  echo "  4. ✅ Review investor Q&A"
  echo "  5. ✅ Set up backup plan (hotspot, recording)"
  echo ""
  echo "You're ready to dominate that demo! 🚀"
  echo ""
fi

echo "=========================================================="
echo "Detailed logs:"
echo "  Build: /tmp/build-output.txt"
echo "  Audit: /tmp/audit-output.txt"
echo "  Demo: /tmp/demo-output.txt"
echo "  Security: /tmp/npm-audit.txt"
echo "=========================================================="
echo ""

exit 0
