# ON1ON.Live - Comprehensive Testing Guide

## Testing Checklist

Use this guide to systematically test all features of the ON1ON.Live platform.

## 1. Landing Page Testing

### Hero Section
- [ ] Page loads without errors
- [ ] Headline "Stop Losing $14K+ Every Year" is visible
- [ ] CTA buttons are clickable
- [ ] Trust badges display correctly
- [ ] Responsive on mobile (< 768px)
- [ ] Responsive on tablet (768px - 1024px)
- [ ] Responsive on desktop (> 1024px)

### How It Works Section
- [ ] All 3 columns display correctly (showcasing AI capabilities)
- [ ] Icons render properly
- [ ] Text is readable
- [ ] Section is responsive

### Pricing Section
- [ ] All 3 pricing tiers visible
- [ ] Prices display correctly ($297, $597, $997)
- [ ] Feature lists are complete
- [ ] CTA buttons link to signup
- [ ] "Most Popular" badge shows on Professional tier

### Data Transparency Section
- [ ] All 12 data sources listed
- [ ] Security information displays
- [ ] Section is visually appealing

### FAQ Section
- [ ] All 7 questions display
- [ ] Questions are expandable/collapsible
- [ ] Answers are clear and complete

### Navigation
- [ ] "Login" button navigates to /login
- [ ] "Sign Up" button navigates to /signup
- [ ] Page scrolls smoothly

## 2. Authentication Testing

### Sign Up Flow
- [ ] Navigate to /signup
- [ ] Form displays all fields (email, password, truck name, phone)
- [ ] Email validation works
- [ ] Password strength indicator shows
- [ ] Phone number formats automatically
- [ ] Submit button is disabled until form is valid
- [ ] Success: Redirects to dashboard after signup
- [ ] Error: Shows appropriate error message
- [ ] "Already have an account?" link works

### Login Flow
- [ ] Navigate to /login
- [ ] Email and password fields display
- [ ] "Forgot password?" link is visible
- [ ] Submit with valid credentials redirects to dashboard
- [ ] Submit with invalid credentials shows error
- [ ] "Don't have an account?" link works

### Session Management
- [ ] After login, refresh page maintains session
- [ ] Logout button works from dashboard
- [ ] After logout, protected routes redirect to login
- [ ] Back button after logout doesn't show protected content

## 3. Dashboard Testing

### Page Load
- [ ] Dashboard loads without errors
- [ ] Welcome message shows user's truck name
- [ ] All KPI cards display
- [ ] No console errors

### KPI Cards
- [ ] Monthly Revenue card shows value
- [ ] Potential Lost Revenue card shows value
- [ ] Active Recommendations card shows count
- [ ] ROI from ON1ON card shows value

### Revenue Leaks Widget
- [ ] At least 3 revenue leaks display
- [ ] Each leak shows issue, current vs suggested, monthly gain
- [ ] "Apply Recommendation" buttons are clickable

### Upcoming Opportunities
- [ ] Events list displays
- [ ] Each event shows name, date, potential revenue
- [ ] Permit status badges show (approved/pending)

### Recent Insights
- [ ] Insights display with proper icons
- [ ] Each insight shows type, message, date, confidence
- [ ] Icons match insight type (revenue/location/permit)

### Quick Actions
- [ ] "Run New Analysis" button navigates to reports
- [ ] "Upload Sales Data" button (shows coming soon)
- [ ] "View Full Reports" button navigates to reports
- [ ] "View Analytics" button navigates to /analytics

### Navigation
- [ ] Settings icon navigates to /settings
- [ ] Logout button works
- [ ] Back button in browser works correctly

## 4. Analytics Page Testing

### Page Load
- [ ] Analytics page loads without errors
- [ ] Charts render without flickering
- [ ] No console errors

### Filters
- [ ] Date range selector works (week/month/quarter/year)
- [ ] Location filter shows all locations
- [ ] Selecting filters updates charts
- [ ] "Export CSV" button downloads file

### KPI Cards
- [ ] Total Revenue displays
- [ ] Avg Per Day displays
- [ ] Growth Rate displays (with +/- indicator)
- [ ] Locations count displays

### Revenue Trend Chart
- [ ] Line chart renders
- [ ] X-axis shows dates
- [ ] Y-axis shows revenue
- [ ] Tooltip shows on hover
- [ ] Chart is responsive

### Location Performance Chart
- [ ] Bar chart renders
- [ ] All locations shown
- [ ] Bars are sized proportionally
- [ ] Labels are readable

### Weather Impact Chart
- [ ] Bar chart renders
- [ ] Weather conditions shown
- [ ] Average revenue displayed

### Menu Item Analysis Chart
- [ ] Pie chart renders
- [ ] All items labeled
- [ ] Colors are distinct
- [ ] Percentages make sense

### Responsiveness
- [ ] Charts scale on mobile
- [ ] Filters stack vertically on small screens
- [ ] No horizontal scroll

## 5. Settings Page Testing

### Profile Tab
- [ ] Truck name field pre-filled
- [ ] Email field pre-filled and disabled
- [ ] Phone field pre-filled
- [ ] Phone number formats as you type
- [ ] "Save Changes" button works
- [ ] Success message shows after save
- [ ] Changes persist after page refresh

### Subscription Tab
- [ ] Current plan displays (Professional)
- [ ] Plan price shown ($597/month)
- [ ] Feature list displays with checkmarks
- [ ] "Manage Billing" button opens Stripe portal
- [ ] "Change Plan" button (shows alert)
- [ ] Usage metrics display (analyses, API calls)
- [ ] Progress bars or counts show usage

### Integrations Tab
- [ ] Square POS card displays
- [ ] Clover POS card displays
- [ ] Toast POS card displays
- [ ] "Connect" buttons work (show alert)
- [ ] Connection status shows correctly
- [ ] Note about API credentials displays

### Notifications Tab
- [ ] All 5 notification toggles display
- [ ] Toggle switches work (visual feedback)
- [ ] Settings can be changed
- [ ] "Save Preferences" button works

### Data & Privacy Tab
- [ ] "Export Your Data" section displays
- [ ] "Request Data Export" button works (shows alert)
- [ ] "Delete Account" section displays (in red)
- [ ] "Delete My Account" button shows confirmation
- [ ] Privacy policy links display

### Tab Navigation
- [ ] Clicking tabs switches content
- [ ] Active tab is highlighted
- [ ] Tab state persists within session
- [ ] Mobile: Tabs wrap or scroll horizontally

## 6. Pricing Page Testing

### Page Load
- [ ] Pricing page loads from /pricing
- [ ] All content visible
- [ ] No console errors

### Billing Toggle
- [ ] Monthly/Annual toggle works
- [ ] Prices update when toggling
- [ ] Annual shows "Save 2 months" label
- [ ] Savings amount calculates correctly

### Pricing Cards
- [ ] All 3 tiers display
- [ ] Prices show correctly
- [ ] Feature lists are complete
- [ ] Limitations show (X icons)
- [ ] "Most Popular" badge on Professional
- [ ] CTA buttons navigate to signup

### ROI Calculator
- [ ] Annual Revenue input accepts numbers
- [ ] Profit Margin input accepts numbers
- [ ] Calculations update live
- [ ] Current Annual Loss displays
- [ ] Potential Savings calculates
- [ ] Payback Period shows in months
- [ ] Net Annual Gain shows
- [ ] ROI percentage calculates
- [ ] All numbers format with commas

### Guarantees Section
- [ ] 3 guarantee cards display
- [ ] Icons render
- [ ] Text is clear

### FAQ Section
- [ ] Pricing-specific questions display
- [ ] Answers are clear

### Navigation
- [ ] "Back" button returns to landing
- [ ] CTA buttons navigate to signup

## 7. Stripe Integration Testing

### Checkout Flow
- [ ] Click "Sign Up" from pricing page
- [ ] Complete signup form
- [ ] Select a plan
- [ ] Stripe checkout loads (or shows coming soon)
- [ ] Payment form accepts test card (4242 4242 4242 4242)
- [ ] Success redirects to dashboard
- [ ] Subscription activates

### Customer Portal
- [ ] From settings, click "Manage Billing"
- [ ] Stripe portal opens in new tab
- [ ] Can view invoices
- [ ] Can update payment method
- [ ] Can cancel subscription
- [ ] Can reactivate subscription

### Subscription Status
- [ ] Active subscription shows in settings
- [ ] Plan details are correct
- [ ] Billing date shows
- [ ] Cancel status updates if canceled

## 8. Mobile Responsiveness

Test on actual devices or browser dev tools:

### Mobile (< 768px)
- [ ] Landing page: All sections stack vertically
- [ ] Landing page: Text is readable without zooming
- [ ] Landing page: Buttons are tap-friendly (44x44px min)
- [ ] Dashboard: KPI cards stack in single column
- [ ] Dashboard: Widgets are full width
- [ ] Dashboard: Quick actions stack
- [ ] Analytics: Charts are full width
- [ ] Analytics: Filters stack vertically
- [ ] Settings: Tabs scroll horizontally or wrap
- [ ] Settings: Forms are full width
- [ ] Pricing: Cards stack in single column
- [ ] Navigation: Menu is accessible
- [ ] No horizontal scrolling anywhere

### Tablet (768px - 1024px)
- [ ] Landing page: 2-column layouts work
- [ ] Dashboard: 2x2 KPI grid
- [ ] Dashboard: 2-column widgets
- [ ] Analytics: Charts fit nicely
- [ ] Settings: Tabs fit on one line
- [ ] Pricing: 2-column or 3-column layout

### Desktop (> 1024px)
- [ ] All layouts use available space
- [ ] Max-width containers center content
- [ ] No excessive whitespace
- [ ] Charts are legible

## 9. Performance Testing

### Page Load Times
- [ ] Landing page: < 2 seconds
- [ ] Dashboard: < 3 seconds
- [ ] Analytics: < 3 seconds
- [ ] Settings: < 2 seconds
- [ ] Pricing: < 2 seconds

### Lighthouse Scores (Chrome DevTools)
Run Lighthouse audit on each page:
- [ ] Performance: > 90
- [ ] Accessibility: > 95
- [ ] Best Practices: > 90
- [ ] SEO: > 90

### Network
- [ ] Test on throttled 3G
- [ ] Test on Fast 3G
- [ ] Images load progressively
- [ ] No layout shifts during load

## 10. Security Testing

### Authentication
- [ ] Cannot access dashboard without login
- [ ] Cannot access settings without login
- [ ] Cannot access analytics without login
- [ ] Session expires after logout
- [ ] Password is not visible in network requests
- [ ] API keys not exposed in client code

### Data Access
- [ ] Can only see own data (not other users')
- [ ] Cannot modify other users' profiles
- [ ] Database queries use RLS policies

### Forms
- [ ] Email validation prevents invalid emails
- [ ] Password must meet strength requirements
- [ ] No SQL injection vulnerabilities
- [ ] No XSS vulnerabilities (test with <script>alert(1)</script>)

## 11. Error Handling

### Network Errors
- [ ] Disconnect internet, try loading dashboard
- [ ] Error message shows
- [ ] Retry option available
- [ ] No crash or infinite loading

### API Errors
- [ ] Invalid API response shows user-friendly error
- [ ] Network timeout shows error message
- [ ] 500 errors handled gracefully

### Form Errors
- [ ] Empty required fields show validation errors
- [ ] Invalid email shows error
- [ ] Weak password shows error
- [ ] Duplicate email on signup shows error

## 12. Browser Compatibility

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Mobile Chrome (Android)

## 13. Accessibility Testing

### Keyboard Navigation
- [ ] Tab through all interactive elements
- [ ] Enter key activates buttons
- [ ] Focus indicators are visible
- [ ] No keyboard traps

### Screen Reader
- [ ] Images have alt text
- [ ] Buttons have descriptive labels
- [ ] Form fields have labels
- [ ] ARIA labels used where appropriate

### Color Contrast
- [ ] Text meets WCAG AA (4.5:1)
- [ ] Interactive elements are distinguishable
- [ ] Focus states are visible

## Bug Reporting Template

When you find a bug, report it with:

**Title**: Short description

**Steps to Reproduce**:
1. Go to...
2. Click on...
3. Observe...

**Expected Behavior**: What should happen

**Actual Behavior**: What actually happens

**Environment**:
- Browser:
- Device:
- OS:

**Screenshots/Videos**: If applicable

**Priority**: Critical / High / Medium / Low

## Test Results Summary

After completing testing, fill out:

**Date Tested**: _________

**Pages Tested**:
- [ ] Landing Page
- [ ] Pricing Page
- [ ] Login/Signup
- [ ] Dashboard
- [ ] Analytics
- [ ] Settings
- [ ] My Reports

**Critical Bugs Found**: _____

**High Priority Bugs**: _____

**Medium/Low Bugs**: _____

**Test Status**: ☐ PASS ☐ FAIL

**Notes**:
_______________________________________
_______________________________________

---

**Ready for Production?** ☐ YES ☐ NO

**Approval**: ___________________ Date: ___________
