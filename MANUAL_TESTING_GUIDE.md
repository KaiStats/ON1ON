# 🧪 Manual Testing Guide - Interactive Checklist

**Dev Server:** ✅ Running at http://localhost:5173/
**Checklist URL:** http://localhost:5173/manual-test-checklist.html

---

## 🎯 HOW TO USE THE INTERACTIVE CHECKLIST

### Step 1: Open the Checklist
```
Open your browser and navigate to:
http://localhost:5173/manual-test-checklist.html
```

You'll see a beautiful dark-themed testing dashboard with:
- Progress bar at the top
- Stats showing 0/19 tests passed
- Tests organized by priority (Critical, High, Medium)

### Step 2: Test Each Item

**Click on each test item as you verify it:**
- First click = ✅ Marks as PASSED (green highlight)
- Second click = Unmarks (returns to gray)

**Your progress saves automatically** in your browser's localStorage.

---

## 🚨 CRITICAL TESTS (6 Tests) - Must All Pass

### Test 1: Landing Page Loads Without Errors
**What to do:**
1. Open http://localhost:5173/
2. Page should load in <2 seconds
3. Press F12 to open DevTools
4. Check Console tab - should be ZERO red errors
5. Click the test in checklist if it passes

**Expected Result:** Page loads quickly, no console errors

---

### Test 2: Login Page Accessible
**What to do:**
1. Navigate to http://localhost:5173/login
2. Verify you see:
   - Email input field
   - Password input field
   - "Login" button
   - "Sign Up" link
3. No errors in console (F12)
4. Click the test in checklist if it passes

**Expected Result:** Login form displays correctly

---

### Test 3: Dashboard Loads for Authenticated Users
**What to do:**
1. From login page, enter test credentials:
   - Email: demo@on1on.live
   - Password: demo123
2. Click "Login" button
3. Should redirect to /dashboard
4. Verify dashboard widgets load:
   - Health score
   - Sales trends
   - Recommendations
5. No console errors
6. Click the test in checklist if it passes

**Expected Result:** Dashboard displays without errors

**Note:** If you don't have demo credentials set up, you can still verify the dashboard page exists by checking that navigation doesn't show a 404 error.

---

### Test 4: Early Warning Route Works ⭐ INVESTOR CRITICAL
**What to do:**
1. Navigate to http://localhost:5173/early-warning
2. Page should load (not 404)
3. Verify you see early warning content
4. Check console - no red errors
5. Click the test in checklist if it passes

**Expected Result:** Early warning page displays

**Why Critical:** This is a key investor demo feature

---

### Test 5: Prediction Accuracy Route Works ⭐ INVESTOR CRITICAL
**What to do:**
1. Navigate to http://localhost:5173/prediction-accuracy
2. Page should load (not 404)
3. Verify you see prediction accuracy dashboard
4. Check console - no red errors
5. Click the test in checklist if it passes

**Expected Result:** Prediction accuracy dashboard displays

**Why Critical:** This is a key investor demo feature for transparency

---

### Test 6: No Console Errors on Any Page
**What to do:**
1. Open DevTools (F12)
2. Go to Console tab
3. Clear console (trash icon)
4. Navigate through these pages:
   - / (landing)
   - /login
   - /dashboard
   - /early-warning
   - /prediction-accuracy
   - /pricing
5. After visiting all pages, check console
6. Should be ZERO red error messages
7. Yellow warnings are OK
8. Click the test in checklist if it passes

**Expected Result:** Zero console errors across all pages

**Note:** Warnings about dev mode, HMR, or similar are OK. Only red ERROR messages are problematic.

---

## ⚡ HIGH PRIORITY TESTS (5 Tests)

### Test 7: Pricing Page Displays Correctly
**What to do:**
1. Navigate to http://localhost:5173/pricing
2. Verify you see pricing tiers
3. All tier cards should be visible
4. Buttons should be clickable
5. Click the test in checklist if it passes

---

### Test 8: Navigation Buttons Work
**What to do:**
1. From landing page (/)
2. Test these buttons:
   - "Get Started" → Should go to /signup
   - "Login" → Should go to /login
   - "Pricing" → Should go to /pricing
3. All navigation should work smoothly
4. Click the test in checklist if it passes

---

### Test 9: Analytics Page Accessible
**What to do:**
1. Navigate to http://localhost:5173/analytics
2. Page should load (may need authentication)
3. If redirected to login, that's OK (route exists)
4. No 404 error
5. Click the test in checklist if it passes

---

### Test 10: Settings Page Works
**What to do:**
1. Navigate to http://localhost:5173/settings
2. Settings form should display
3. Verify editable fields exist
4. Click the test in checklist if it passes

---

### Test 11: Mobile Responsive Design
**What to do:**
1. Open DevTools (F12)
2. Click the device toggle icon (phone/tablet icon)
3. Select "iPhone SE" or similar small device
4. Navigate to landing page
5. Verify:
   - No horizontal scrolling
   - Text is readable
   - Buttons are tappable
   - Layout adjusts properly
6. Click the test in checklist if it passes

---

## 📋 MEDIUM PRIORITY TESTS (4 Tests)

### Test 12: Free Scan Page Works
**What to do:**
1. Navigate to http://localhost:5173/free-scan
2. Form should display
3. Click the test in checklist if it passes

---

### Test 13: Privacy Policy Accessible
**What to do:**
1. Navigate to http://localhost:5173/privacy
2. Privacy policy content should load
3. Click the test in checklist if it passes

---

### Test 14: Terms of Service Accessible
**What to do:**
1. Navigate to http://localhost:5173/terms
2. Terms content should load
3. Click the test in checklist if it passes

---

### Test 15: 404 Page Shows for Invalid Routes
**What to do:**
1. Navigate to http://localhost:5173/invalid-route-xyz-123
2. Should show 404 "Page Not Found" error
3. NOT a blank page or crash
4. Click the test in checklist if it passes

---

## ✅ WHEN YOU'RE DONE

### Export Your Results
1. Click "Export Results" button at bottom
2. Downloads a JSON file with your test results
3. Shows:
   - Total tests: 19
   - Passed: X
   - Failed: X
   - Demo ready: true/false

### Check Your Score
- **19/19 Passed:** 🎉 Perfect - 100% ready for demo
- **15-18 Passed:** ✅ Good - Ready for demo (minor issues)
- **12-14 Passed:** ⚠️ Caution - Fix high priority issues
- **<12 Passed:** ❌ Not ready - Fix critical issues first

### Critical Test Requirements
**All 6 critical tests MUST pass for demo readiness:**
- ✅ Landing page loads
- ✅ Login page accessible
- ✅ Dashboard loads
- ✅ Early Warning works ⭐
- ✅ Prediction Accuracy works ⭐
- ✅ No console errors

**If all 6 critical tests pass → You can demo with confidence!**

---

## 🐛 TROUBLESHOOTING

### Issue: Page Shows Blank White Screen
**Solution:**
1. Check console (F12) for errors
2. Verify dev server is running
3. Try hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
4. Clear browser cache

### Issue: Route Shows 404 Error
**Solution:**
1. Check if route exists in App.tsx
2. Verify exact spelling of URL
3. Restart dev server: Ctrl+C then `npm run dev`

### Issue: Console Shows Red Errors
**Solution:**
1. Read the error message carefully
2. Common fixes:
   - Missing environment variables → Check .env file
   - API errors → Check Supabase connection
   - Component errors → Check component imports
3. Report specific error for help

### Issue: Tests Won't Mark as Passed
**Solution:**
1. Click directly on the test item (not just the checkbox)
2. Wait a moment, click again if needed
3. Refresh page - state should persist
4. If still broken, clear localStorage and try again

---

## 📊 EXPECTED RESULTS

**Optimal Test Results:**
```
✅ CRITICAL TESTS: 6/6 passed (100%)
✅ HIGH PRIORITY: 5/5 passed (100%)
✅ MEDIUM PRIORITY: 4/4 passed (100%)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ TOTAL: 19/19 passed (100%)
🎉 DEMO READY!
```

**Acceptable for Demo:**
```
✅ CRITICAL TESTS: 6/6 passed (100%)
✅ HIGH PRIORITY: 4/5 passed (80%)
✅ MEDIUM PRIORITY: 3/4 passed (75%)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ TOTAL: 13/19 passed (68%)
✅ DEMO READY with minor issues
```

**Not Ready for Demo:**
```
⚠️ CRITICAL TESTS: 4/6 passed (67%)
✅ HIGH PRIORITY: 3/5 passed (60%)
✅ MEDIUM PRIORITY: 2/4 passed (50%)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
❌ TOTAL: 9/19 passed (47%)
❌ FIX CRITICAL ISSUES FIRST
```

---

## 🎯 QUICK TESTING CHECKLIST

**Fast Track (5 minutes):**
- [ ] Landing page loads (/)
- [ ] Login page displays (/login)
- [ ] Dashboard accessible (/dashboard)
- [ ] Early Warning works (/early-warning) ⭐
- [ ] Prediction Accuracy works (/prediction-accuracy) ⭐
- [ ] Zero console errors
- [ ] Pricing page displays (/pricing)

**If all 7 pass → You're demo-ready!**

---

## 💡 TIPS

**Browser Tips:**
- Use Chrome or Firefox for best DevTools
- Keep DevTools open (F12) during all testing
- Clear cache if you see stale data: Ctrl+Shift+Del

**Testing Tips:**
- Test critical items first (they're at the top)
- Take notes on any issues you find
- Screenshot any errors for troubleshooting
- Test on the same device you'll use for demo

**Time Management:**
- Critical tests: 5 minutes
- High priority tests: 5 minutes
- Medium priority tests: 3 minutes
- Export and review: 2 minutes
- **Total: ~15 minutes**

---

## 🚀 AFTER TESTING

### If All Tests Pass:
1. Export results (JSON file)
2. Run automated smoke test: `./RUN_BEFORE_DEMO.sh`
3. You're ready for investor demo!
4. Review `DEMO_DAY_QUICK_REF.md` for talking points

### If Some Tests Fail:
1. Note which tests failed
2. Check priority level (Critical > High > Medium)
3. Fix critical failures immediately
4. High/medium failures can be documented as "known issues"
5. Re-test after fixes
6. Decide if you're ready to demo

### Critical Failures = Not Ready
If any of the 6 critical tests fail, **DO NOT DEMO** until fixed:
- Landing page not loading
- Login page broken
- Dashboard inaccessible
- Early Warning missing/broken
- Prediction Accuracy missing/broken
- Console errors on key pages

---

**Ready to start?**

1. ✅ Dev server running at http://localhost:5173/
2. 🧪 Open http://localhost:5173/manual-test-checklist.html
3. 📝 Click through each test as you verify it
4. 📊 Export results when done
5. 🚀 You're ready to demo!

**Good luck!** You've got this! 💪✨
