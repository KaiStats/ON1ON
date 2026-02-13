# UI/UX Manual Testing Checklist
## Complete Route & Button Verification for Investor Demo

**CRITICAL:** Test all these BEFORE investor demo
**Time Required:** 30 minutes
**Tester:** [Your Name]
**Date:** [Test Date]

---

## 🎯 QUICK SMOKE TEST (5 minutes - Run RIGHT before demo)

| Test | Expected Result | Status | Notes |
|------|----------------|--------|-------|
| ✅ Landing page loads | Page loads < 2 seconds, no errors | ☐ | |
| ✅ "Get Started" button works | Goes to signup/dashboard | ☐ | |
| ✅ "Book Demo" button works | Opens Calendly or demo form | ☐ | |
| ✅ Login page accessible | /login loads correctly | ☐ | |
| ✅ Dashboard route exists | /dashboard exists (may redirect) | ☐ | |
| ✅ No console errors | Check browser console | ☐ | |

**If ALL 6 pass → You're ready to demo ✅**

---

## 📱 LANDING PAGE TESTS (5 minutes)

### Navigation
- [ ] **Header logo** → Refreshes page or goes home
- [ ] **"Features" link** → Scrolls to features section
- [ ] **"Pricing" link** → Goes to /pricing page
- [ ] **"About" link** → Goes to about section or page
- [ ] **"Login" link** → Goes to /login page
- [ ] **"Sign Up" button** → Goes to /signup page

### Hero Section
- [ ] **Primary CTA** ("Get Started") → Signup or dashboard
- [ ] **Secondary CTA** ("Book Demo") → Demo booking
- [ ] **Video play button** (if present) → Plays demo video

### Features Section
- [ ] All feature cards display correctly
- [ ] Images load properly
- [ ] No broken layouts on mobile

### Pricing Section
- [ ] All pricing tiers visible
- [ ] Prices display correctly
- [ ] "Choose Plan" buttons work
- [ ] Comparison table shows all features

### Footer
- [ ] **Privacy Policy** link → Goes to /privacy
- [ ] **Terms of Service** link → Goes to /terms
- [ ] **Contact** link → Opens contact form or email
- [ ] Social media links work (if present)

**Landing Page Score: ___ / 20**

---

## 🔐 AUTHENTICATION TESTS (5 minutes)

### Login Page (/login)
- [ ] Page loads without errors
- [ ] Email input field works
- [ ] Password input field works
- [ ] "Show password" toggle works
- [ ] "Forgot Password" link → Goes to reset page
- [ ] "Sign Up" link → Goes to /signup
- [ ] "Login" button submits form
- [ ] Invalid credentials → Shows error message
- [ ] Valid credentials → Redirects to dashboard

### Signup Page (/signup)
- [ ] Page loads without errors
- [ ] All form fields present
- [ ] Email validation works
- [ ] Password strength indicator works
- [ ] "Terms & Conditions" checkbox present
- [ ] "Sign Up" button submits form
- [ ] Duplicate email → Shows error
- [ ] Successful signup → Redirects to dashboard
- [ ] "Already have account?" → Goes to /login

### Password Reset (/reset-password)
- [ ] Page loads without errors
- [ ] Email input field works
- [ ] "Send Reset Link" button works
- [ ] Success message displays
- [ ] Invalid email → Shows error

**Authentication Score: ___ / 23**

---

## 📊 DASHBOARD TESTS (10 minutes)

### Main Dashboard (/dashboard)
- [ ] Page loads without redirect loop
- [ ] User name displays correctly
- [ ] Health score widget displays
- [ ] Recent activity shows
- [ ] Charts render correctly
- [ ] No console errors

### Navigation Sidebar
- [ ] **Dashboard** → Stays on /dashboard
- [ ] **Early Warning** → Goes to /early-warning
- [ ] **AI Advisor** → Goes to /ai-advisor
- [ ] **Analytics** → Goes to /analytics
- [ ] **Settings** → Goes to /settings
- [ ] **Logout** → Logs out and goes to landing

### Widgets
- [ ] Health Score displays (0-100)
- [ ] Color coding correct (green/yellow/red)
- [ ] Sales trend chart renders
- [ ] Recommendations show (if applicable)
- [ ] Payment countdown shows
- [ ] "View Details" buttons work

### Mobile Dashboard
- [ ] Mobile menu button visible on mobile
- [ ] Menu opens/closes correctly
- [ ] All links work in mobile menu
- [ ] Charts are responsive
- [ ] No horizontal scrolling

**Dashboard Score: ___ / 25**

---

## 🚨 EARLY WARNING PAGE TESTS (5 minutes)

### Early Warning Dashboard (/early-warning)
- [ ] Page loads correctly
- [ ] Risk score displays
- [ ] 7 leading indicators show
- [ ] Tier 1 signals highlighted (if triggered)
- [ ] Tier 2 signals highlighted (if triggered)
- [ ] Tier 3 signals highlighted (if triggered)
- [ ] Historical chart shows
- [ ] Recommended actions display
- [ ] "View Full Report" button works
- [ ] Export PDF button works

**Early Warning Score: ___ / 10**

---

## 🤖 AI ADVISOR PAGE TESTS (3 minutes)

### AI Advisor (/ai-advisor)
- [ ] Page loads correctly
- [ ] Chat interface displays
- [ ] Can type message
- [ ] Send button works
- [ ] Response displays
- [ ] Historical conversations show
- [ ] "New Conversation" button works

**AI Advisor Score: ___ / 7**

---

## 📈 ANALYTICS PAGE TESTS (3 minutes)

### Analytics Dashboard (/analytics)
- [ ] Page loads correctly
- [ ] Date range selector works
- [ ] Revenue chart displays
- [ ] Expense chart displays
- [ ] Profit margin shows
- [ ] Location performance chart
- [ ] Export button works

**Analytics Score: ___ / 7**

---

## 💰 PRICING PAGE TESTS (5 minutes)

### Pricing Page (/pricing)
- [ ] Page loads without errors
- [ ] All pricing tiers visible (Free, Starter, Growth, etc.)
- [ ] Prices display correctly
- [ ] Features list for each tier shows
- [ ] "Choose Plan" buttons work
- [ ] Billing toggle (monthly/annual) works
- [ ] Comparison table shows correctly
- [ ] FAQ section displays
- [ ] "Contact Sales" button works

### Pricing Interactions
- [ ] Hover effects work on cards
- [ ] Selected tier highlights
- [ ] Clicking "Get Started" → Goes to signup with plan selected
- [ ] "Upgrade" button (if logged in) works

**Pricing Score: ___ / 13**

---

## 🆓 FREE SCAN PAGE TESTS (5 minutes)

### Free Scan Form (/free-scan)
- [ ] Page loads correctly
- [ ] All form fields present
- [ ] Business name input works
- [ ] Location input works
- [ ] Revenue input works
- [ ] Email input works
- [ ] Phone input works
- [ ] "Get Free Scan" button works
- [ ] Form validation works
- [ ] Success message displays
- [ ] Results show (if immediate)

**Free Scan Score: ___ / 11**

---

## ⚙️ SETTINGS PAGE TESTS (5 minutes)

### Settings (/settings)
- [ ] Page loads correctly
- [ ] Profile section displays
- [ ] Can edit name
- [ ] Can edit email
- [ ] Can edit phone
- [ ] Can change password
- [ ] "Save Changes" button works
- [ ] Success message shows
- [ ] Changes persist after refresh

### Notification Settings
- [ ] Email notifications toggle works
- [ ] SMS notifications toggle works
- [ ] Push notifications toggle works
- [ ] Preferences save correctly

### Connected Accounts
- [ ] Bank connection status shows
- [ ] "Connect Bank" button works (Plaid modal)
- [ ] POS integration status shows
- [ ] "Disconnect" buttons work

**Settings Score: ___ / 18**

---

## 📊 PREDICTION ACCURACY PAGE (Investor Critical) (5 minutes)

### Transparency Dashboard (/prediction-accuracy)
- [ ] Page loads correctly
- [ ] Confusion matrix displays
- [ ] Accuracy percentage shows (e.g., 92.3%)
- [ ] Calibration curve renders
- [ ] Monthly trend chart displays
- [ ] Success case studies show
- [ ] ROI calculator works
- [ ] "Download Report" button works

**Prediction Accuracy Score: ___ / 8**

---

## 📱 MOBILE RESPONSIVENESS (5 minutes)

### Test on Mobile Device or Browser DevTools
- [ ] Landing page responsive (no horizontal scroll)
- [ ] Dashboard responsive
- [ ] Charts resize correctly
- [ ] Mobile menu works
- [ ] Forms are usable on mobile
- [ ] Buttons are tappable (not too small)
- [ ] Text is readable (not too small)
- [ ] Images scale correctly

**Mobile Score: ___ / 8**

---

## ♿ ACCESSIBILITY QUICK CHECK (3 minutes)

### Basic Accessibility
- [ ] Can tab through interactive elements
- [ ] Focus indicators visible
- [ ] Can use Enter to activate buttons
- [ ] All images have alt text (check with screen reader or inspector)
- [ ] Color contrast sufficient (no light gray on white)
- [ ] Forms have labels
- [ ] Error messages are clear

**Accessibility Score: ___ / 7**

---

## 🚀 PERFORMANCE CHECK (3 minutes)

### Load Times (Chrome DevTools Network tab)
- [ ] Landing page loads < 3 seconds
- [ ] Dashboard loads < 3 seconds
- [ ] Pricing page loads < 2 seconds
- [ ] No images > 500KB
- [ ] Total page size < 5MB

### Browser Console
- [ ] No errors on landing page
- [ ] No errors on dashboard
- [ ] No 404 for resources
- [ ] No CORS errors

**Performance Score: ___ / 9**

---

## 🎬 INVESTOR DEMO SPECIFIC TESTS (10 minutes)

### Maria's Tacos Demo Scenario
- [ ] Can navigate to demo account (if pre-seeded)
- [ ] Risk score shows as CRITICAL (Week 1 data)
- [ ] Can view 3 Tier 1 signals triggered
- [ ] Root causes identified (3 causes)
- [ ] Action recommendations display
- [ ] Can switch to Week 8 data
- [ ] Risk score shows as HEALTHY (Week 8)
- [ ] Recovery story is clear

### Lender Dashboard View
- [ ] Portfolio overview displays
- [ ] 4 trucks shown in demo
- [ ] 2 trucks marked "at risk"
- [ ] 1 truck marked "critical"
- [ ] Can drill down into truck details
- [ ] Charts render correctly
- [ ] Export portfolio report works

### Prediction Accuracy Dashboard
- [ ] Confusion matrix clearly visible
- [ ] Can explain true positives, false positives
- [ ] Accuracy percentage prominent
- [ ] Success case studies compelling
- [ ] ROI calculator interactive
- [ ] Calibration curve professional

**Investor Demo Score: ___ / 20**

---

## ✅ FINAL CHECKLIST SUMMARY

| Category | Your Score | Max Score | Pass? |
|----------|-----------|-----------|-------|
| Landing Page | ___ | 20 | ☐ |
| Authentication | ___ | 23 | ☐ |
| Dashboard | ___ | 25 | ☐ |
| Early Warning | ___ | 10 | ☐ |
| AI Advisor | ___ | 7 | ☐ |
| Analytics | ___ | 7 | ☐ |
| Pricing | ___ | 13 | ☐ |
| Free Scan | ___ | 11 | ☐ |
| Settings | ___ | 18 | ☐ |
| Prediction Accuracy | ___ | 8 | ☐ |
| Mobile | ___ | 8 | ☐ |
| Accessibility | ___ | 7 | ☐ |
| Performance | ___ | 9 | ☐ |
| Investor Demo | ___ | 20 | ☐ |
| **TOTAL** | **___** | **186** | ☐ |

---

## 🎯 SCORING GUIDE

- **180-186 (97%+):** ✅ EXCELLENT - Ready for investor demo
- **170-179 (91-96%):** ✅ GOOD - Minor fixes needed, demo-ready
- **160-169 (86-90%):** ⚠️ FAIR - Some issues, fix before demo
- **< 160 (< 86%):** ❌ NEEDS WORK - Do not demo until fixed

---

## 🚨 CRITICAL FAILURES (Any of these = NO DEMO)

- [ ] Landing page doesn't load
- [ ] Login completely broken
- [ ] Dashboard has console errors
- [ ] Prediction accuracy page doesn't load
- [ ] Mobile site is completely broken
- [ ] Multiple 404 errors
- [ ] Obvious security vulnerabilities visible

**If ANY critical failure → STOP and fix immediately**

---

## 📝 NOTES & ISSUES FOUND

**Issue 1:**
- Page/Route: _______________
- Problem: _______________
- Severity: ☐ Critical ☐ High ☐ Medium ☐ Low
- Fix: _______________

**Issue 2:**
- Page/Route: _______________
- Problem: _______________
- Severity: ☐ Critical ☐ High ☐ Medium ☐ Low
- Fix: _______________

**Issue 3:**
- Page/Route: _______________
- Problem: _______________
- Severity: ☐ Critical ☐ High ☐ Medium ☐ Low
- Fix: _______________

---

## ✅ SIGN-OFF

**Tester Name:** _____________________
**Date Tested:** _____________________
**Total Score:** _____ / 186 (**_____%**)
**Ready for Investor Demo?** ☐ YES ☐ NO

**Tester Signature:** _____________________

---

**NEXT STEPS AFTER TESTING:**

1. ☐ Fix any critical issues immediately
2. ☐ Document all medium/high issues
3. ☐ Retest failed sections
4. ☐ Get final sign-off
5. ☐ Run smoke test right before demo
6. ☐ Prepare backup screenshots (in case live demo fails)

**Good luck with your investor demo!** 🚀
