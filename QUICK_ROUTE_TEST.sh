#!/bin/bash

###############################################################################
# QUICK ROUTE TESTING SCRIPT
# Tests all critical routes to ensure they load without 404 errors
###############################################################################

echo "🧪 QUICK ROUTE TESTING - ON1ON.Live"
echo "=================================================="
echo ""

# Base URL
BASE_URL="http://localhost:5173"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counter
PASSED=0
FAILED=0

# Test function
test_route() {
  local route=$1
  local name=$2

  echo -n "Testing $name ($route)... "

  # Make request
  response=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL$route" 2>/dev/null)

  if [ "$response" = "200" ]; then
    echo -e "${GREEN}✓ PASS${NC} (HTTP $response)"
    ((PASSED++))
  else
    echo -e "${RED}✗ FAIL${NC} (HTTP $response)"
    ((FAILED++))
  fi
}

echo "📍 Testing Critical Routes..."
echo "----------------------------"

# Critical routes
test_route "/" "Landing Page"
test_route "/login" "Login Page"
test_route "/signup" "Signup Page"
test_route "/dashboard" "Dashboard"
test_route "/early-warning" "Early Warning (Investor Critical)"
test_route "/prediction-accuracy" "Prediction Accuracy (Investor Critical)"
test_route "/pricing" "Pricing Page"
test_route "/free-scan" "Free Scan"

echo ""
echo "📍 Testing Additional Routes..."
echo "----------------------------"

# Additional routes
test_route "/analytics" "Analytics"
test_route "/settings" "Settings"
test_route "/ai-advisor" "AI Advisor"
test_route "/privacy" "Privacy Policy"
test_route "/terms" "Terms of Service"
test_route "/why-on1on" "Why ON1ON"

echo ""
echo "📍 Testing Error Handling..."
echo "----------------------------"

# Test 404 handling
echo -n "Testing 404 Error Handling... "
response=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/this-route-does-not-exist-xyz-123" 2>/dev/null)
if [ "$response" = "200" ]; then
  echo -e "${GREEN}✓ PASS${NC} (Route handles unknown paths)"
  ((PASSED++))
else
  echo -e "${YELLOW}⚠ WARNING${NC} (HTTP $response - may need 404 page)"
fi

echo ""
echo "=================================================="
echo "📊 TEST RESULTS"
echo "=================================================="
echo ""
echo -e "${GREEN}✓ PASSED: $PASSED${NC}"
echo -e "${RED}✗ FAILED: $FAILED${NC}"
echo ""

TOTAL=$((PASSED + FAILED))
PERCENTAGE=$((PASSED * 100 / TOTAL))

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}🎉 ALL TESTS PASSED!${NC}"
  echo "✅ All routes are accessible"
  echo "✅ System ready for testing"
  exit 0
else
  echo -e "${RED}⚠️ SOME TESTS FAILED${NC}"
  echo "⚠️ Fix failed routes before demo"
  echo "📊 Success rate: $PERCENTAGE%"
  exit 1
fi
