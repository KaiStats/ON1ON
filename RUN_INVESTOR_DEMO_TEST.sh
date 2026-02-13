#!/bin/bash

###############################################################################
# INVESTOR DEMO READINESS TEST
# Run this before your pitch meeting
###############################################################################

echo "🎯 INVESTOR DEMO READINESS TEST"
echo "=========================================================="
echo ""
echo "Testing the exact demo flow investors will see..."
echo ""
echo "=========================================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if dev server is running
echo "📋 PRE-FLIGHT CHECKS"
echo "=========================================================="
echo ""

echo -n "Dev server status... "
if curl -s http://localhost:5173 > /dev/null 2>&1; then
  echo -e "${GREEN}✓ Running${NC}"
else
  echo -e "${RED}✗ Not running${NC}"
  echo ""
  echo "Please start the dev server first:"
  echo "  npm run dev"
  echo ""
  exit 1
fi

echo -n "Playwright installed... "
if [ -d "node_modules/@playwright" ]; then
  echo -e "${GREEN}✓ Installed${NC}"
else
  echo -e "${RED}✗ Not installed${NC}"
  echo ""
  echo "Please install Playwright:"
  echo "  npx playwright install"
  echo ""
  exit 1
fi

echo ""
echo "🎬 RUNNING INVESTOR DEMO SCENARIOS"
echo "=========================================================="
echo ""

# Run the investor demo tests
npx playwright test tests/e2e/investor-demo-scenarios.spec.ts --reporter=list

TEST_EXIT_CODE=$?

echo ""
echo "📊 DEMO READINESS REPORT"
echo "=========================================================="
echo ""

if [ $TEST_EXIT_CODE -eq 0 ]; then
  echo -e "${GREEN}✅ ALL DEMO SCENARIOS PASSED${NC}"
  echo ""
  echo "Your platform is ready for investor presentation!"
  echo ""
  echo "Next steps:"
  echo "  1. Review: INVESTOR_DEMO_PREPARATION_GUIDE.md"
  echo "  2. Practice: Run through the demo 3-5 times"
  echo "  3. Prepare: Set up demo accounts and data"
  echo "  4. Demo: Close that round!"
  echo ""
  exit 0
else
  echo -e "${RED}⚠️ SOME DEMO SCENARIOS NEED ATTENTION${NC}"
  echo ""
  echo "Review the test output above and fix any issues."
  echo ""
  echo "Common fixes:"
  echo "  - Ensure demo data is set up"
  echo "  - Check that all routes are accessible"
  echo "  - Verify no console errors on key pages"
  echo "  - Test on clean browser (incognito mode)"
  echo ""
  echo "Once fixed, run this script again:"
  echo "  ./RUN_INVESTOR_DEMO_TEST.sh"
  echo ""
  exit 1
fi
