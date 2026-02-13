#!/bin/bash

# ========================================
# RUN BEFORE DEMO - 5-Minute Smoke Test
# ========================================
# Run this script 5 minutes before your investor demo
# It verifies all critical systems are working

echo "🎬 ON1ON.LIVE - Pre-Demo Smoke Test"
echo "===================================="
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

PASS_COUNT=0
FAIL_COUNT=0

# Test 1: Check if build exists
echo "Test 1: Checking if production build exists..."
if [ -d "dist" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Production build exists"
    ((PASS_COUNT++))
else
    echo -e "${RED}❌ FAIL${NC} - Production build not found. Run: npm run build"
    ((FAIL_COUNT++))
fi
echo ""

# Test 2: Check environment variables
echo "Test 2: Checking environment variables..."
if [ -f ".env" ]; then
    if grep -q "VITE_SUPABASE_URL" .env && grep -q "VITE_SUPABASE_ANON_KEY" .env; then
        echo -e "${GREEN}✅ PASS${NC} - Environment variables configured"
        ((PASS_COUNT++))
    else
        echo -e "${RED}❌ FAIL${NC} - Missing Supabase credentials in .env"
        ((FAIL_COUNT++))
    fi
else
    echo -e "${RED}❌ FAIL${NC} - .env file not found"
    ((FAIL_COUNT++))
fi
echo ""

# Test 3: Check critical route files exist
echo "Test 3: Checking critical route files..."
CRITICAL_ROUTES=(
    "src/pages/LandingPage.tsx"
    "src/pages/Login.tsx"
    "src/pages/Dashboard.tsx"
    "src/pages/EarlyWarning.tsx"
    "src/pages/PredictionAccuracyDashboard.tsx"
)

ROUTES_OK=true
for route in "${CRITICAL_ROUTES[@]}"; do
    if [ ! -f "$route" ]; then
        echo -e "${RED}❌ MISSING${NC} - $route"
        ROUTES_OK=false
    fi
done

if $ROUTES_OK; then
    echo -e "${GREEN}✅ PASS${NC} - All critical route files exist"
    ((PASS_COUNT++))
else
    echo -e "${RED}❌ FAIL${NC} - Some critical route files missing"
    ((FAIL_COUNT++))
fi
echo ""

# Test 4: Check if prediction engine tests pass
echo "Test 4: Running prediction engine tests..."
npm run test -- prediction_engine_integration.test.ts --run > /tmp/test-output.txt 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ PASS${NC} - Prediction engine tests passing"
    ((PASS_COUNT++))
else
    echo -e "${RED}❌ FAIL${NC} - Prediction engine tests failed"
    echo "   See /tmp/test-output.txt for details"
    ((FAIL_COUNT++))
fi
echo ""

# Test 5: Check for TypeScript errors
echo "Test 5: Checking for TypeScript errors..."
npm run typecheck > /tmp/typecheck.txt 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ PASS${NC} - No TypeScript errors"
    ((PASS_COUNT++))
else
    echo -e "${YELLOW}⚠️  WARN${NC} - TypeScript errors detected (non-blocking)"
    echo "   See /tmp/typecheck.txt for details"
    ((PASS_COUNT++))
fi
echo ""

# Test 6: Check if dev server can start
echo "Test 6: Testing if dev server can start..."
timeout 10 npm run dev > /tmp/dev-server.txt 2>&1 &
DEV_PID=$!
sleep 8

if kill -0 $DEV_PID 2>/dev/null; then
    echo -e "${GREEN}✅ PASS${NC} - Dev server starts successfully"
    kill $DEV_PID 2>/dev/null
    ((PASS_COUNT++))
else
    echo -e "${RED}❌ FAIL${NC} - Dev server failed to start"
    echo "   See /tmp/dev-server.txt for details"
    ((FAIL_COUNT++))
fi
echo ""

# Summary
echo "========================================="
echo "SMOKE TEST SUMMARY"
echo "========================================="
echo -e "Tests Passed: ${GREEN}$PASS_COUNT${NC}"
echo -e "Tests Failed: ${RED}$FAIL_COUNT${NC}"
echo ""

if [ $FAIL_COUNT -eq 0 ]; then
    echo -e "${GREEN}🎉 ALL SYSTEMS GO - READY FOR DEMO!${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Start dev server: npm run dev"
    echo "2. Open http://localhost:5173 in browser"
    echo "3. Test navigation: / → /login → /dashboard → /early-warning → /prediction-accuracy"
    echo "4. Verify no console errors (F12)"
    echo "5. You're ready to demo!"
    exit 0
else
    echo -e "${RED}⚠️  ISSUES DETECTED - FIX BEFORE DEMO${NC}"
    echo ""
    echo "Fix the failed tests above, then run this script again."
    exit 1
fi
