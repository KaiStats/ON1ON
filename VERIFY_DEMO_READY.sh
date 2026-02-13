#!/bin/bash

# ON1ON.Live - Demo Readiness Verification Script
# Run this before your demo to ensure everything is ready

echo "🏎️  ON1ON.Live - F1 Championship Demo Verification"
echo "=================================================="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check counter
CHECKS_PASSED=0
TOTAL_CHECKS=8

echo "Running pre-demo checks..."
echo ""

# Check 1: Node modules installed
echo -n "1. Checking dependencies... "
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}"
    echo "   Run: npm install"
fi

# Check 2: Environment variables
echo -n "2. Checking .env file... "
if [ -f ".env" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}"
    echo "   .env file missing"
fi

# Check 3: Button components exist
echo -n "3. Checking Button.tsx... "
if [ -f "src/components/Button.tsx" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}"
fi

# Check 4: Enhanced Button exists
echo -n "4. Checking EnhancedButton.tsx... "
if [ -f "src/components/EnhancedButton.tsx" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}"
fi

# Check 5: Test specs exist
echo -n "5. Checking button tests... "
if [ -f "tests/buttons.spec.ts" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}"
fi

# Check 6: Landing page exists
echo -n "6. Checking LandingPage... "
if [ -f "src/pages/LandingPage.tsx" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}"
fi

# Check 7: Dashboard exists
echo -n "7. Checking Dashboard... "
if [ -f "src/pages/Dashboard.tsx" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}"
fi

# Check 8: Build can complete
echo -n "8. Testing build... "
if npm run build > /tmp/build_test.log 2>&1; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}"
    echo "   Check /tmp/build_test.log for details"
fi

echo ""
echo "=================================================="
echo "Results: ${CHECKS_PASSED}/${TOTAL_CHECKS} checks passed"
echo ""

if [ $CHECKS_PASSED -eq $TOTAL_CHECKS ]; then
    echo -e "${GREEN}🏆 CHAMPIONSHIP READY! Your demo is good to go!${NC}"
    echo ""
    echo "Quick Start Commands:"
    echo "  npm run dev     # Start development server"
    echo "  npm run build   # Build for production"
    echo ""
    echo "Demo Pages:"
    echo "  http://localhost:5173/         → Landing"
    echo "  http://localhost:5173/signup   → Sign Up"
    echo "  http://localhost:5173/dashboard → Dashboard"
    echo ""
    exit 0
else
    echo -e "${RED}⚠️  Some checks failed. Review issues above.${NC}"
    echo ""
    exit 1
fi
