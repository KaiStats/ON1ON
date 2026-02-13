# 🗺️ COMPLETE ROUTES OVERVIEW

## All Available Pages in ON1ON.Live

---

## 🎯 **PREMIUM FEATURES** (Your 2 New Modules)

### 1. Vegas Intelligence Dashboard 💰
**URL**: `/vegas-intelligence`
**Value**: $497 lead magnet
**Status**: ✅ Production Ready

**What it does:**
- Interactive map with 50+ Vegas locations
- Revenue estimates ($200-$3,000/day)
- 100+ events for 2026
- Permit database
- Competition analysis
- PDF export

**Try it now:**
```
http://localhost:5173/vegas-intelligence
```

---

### 2. AI Compliance Scanner 🛡️
**URL**: `/compliance-toolkit`
**Value**: $397 included feature
**Status**: ✅ Production Ready

**What it does:**
- GPT-4 Vision photo analysis
- Scans for health code violations
- 8 compliance categories
- Specific fix instructions
- Historical tracking
- Document management

**Try it now:**
```
http://localhost:5173/compliance-toolkit
```

---

## 🏠 **PUBLIC PAGES**

### Landing Pages
- `/` - Main landing page
- `/landing` - ON1ON landing page
- `/why-on1on` - Why choose ON1ON

### Product Info
- `/pricing` - Pricing page
- `/pricing-detailed` - Detailed pricing comparison
- `/demo-booking` - Schedule a demo

### Legal
- `/terms` - Terms of service
- `/privacy` - Privacy policy

---

## 🔐 **AUTHENTICATED PAGES**

### Dashboard & Core
- `/dashboard` - Main user dashboard
- `/settings` - Account settings
- `/preferences` - User preferences
- `/billing` - Billing & subscriptions
- `/my-reports` - Revenue scan reports
- `/analytics` - Usage analytics

### Revenue Tools
- `/revenue-scan` - Upload photos for revenue analysis
- `/results` - View scan results
- `/ai-advisor` - AI business advisor

### Location Intelligence
- `/vegas-intelligence` ⭐ **NEW MODULE 1**
- `/violation-database` - Violation reference database

### Compliance Tools
- `/compliance-toolkit` ⭐ **NEW MODULE 2**

### Special Pages
- `/success` - Payment success page
- `/referrals` - Referral program
- `/onboarding` - New user onboarding

---

## 🧪 **TESTING/DIAGNOSTIC PAGES**

### Environment & Debug
- `/env-check` - Environment variables check
- `/experiments` - Feature experiments
- `/formula1-benchmark` - Performance testing

---

## 📋 **COMPLETE ROUTE LIST**

```javascript
// Public Routes
/                           → Landing page
/landing                    → ON1ON landing
/why-on1on                  → Why ON1ON page
/pricing                    → Pricing
/pricing-detailed           → Detailed pricing
/demo-booking              → Book demo
/terms                      → Terms of service
/privacy                    → Privacy policy
/login                      → Login page
/signup                     → Sign up page
/reset-password             → Password reset

// Authenticated Routes (Protected)
/dashboard                  → Main dashboard
/settings                   → Account settings
/preferences                → User preferences
/billing                    → Billing management
/my-reports                 → Revenue reports
/analytics                  → Analytics dashboard
/revenue-scan              → Revenue photo scan ⭐
/results                    → Scan results
/ai-advisor                → AI business advisor
/vegas-intelligence        → Vegas Intelligence ⭐⭐ NEW
/compliance-toolkit        → AI Compliance Scanner ⭐⭐ NEW
/violation-database        → Violation reference
/success                    → Payment success
/referrals                  → Referral program
/onboarding                → New user onboarding

// Testing/Debug
/env-check                 → Environment check
/experiments               → Feature experiments
/formula1-benchmark        → Performance testing

// 404
*                          → Not Found page
```

---

## 🎯 **KEY USER JOURNEYS**

### Journey 1: New User Discovery
```
1. Land on homepage (/)
2. Scroll through features
3. Click "View Vegas Intelligence" button
4. See map with revenue opportunities
5. Click "Sign Up" to access more features
6. Create account (/signup)
7. Redirected to dashboard (/dashboard)
```

### Journey 2: Revenue Scan
```
1. Login (/login)
2. Go to dashboard (/dashboard)
3. Click "Start Revenue Scan"
4. Upload 3 photos (/revenue-scan)
5. AI analyzes photos
6. View results (/results)
7. Download PDF report
```

### Journey 3: Compliance Check
```
1. Login (/login)
2. Navigate to Compliance Toolkit (/compliance-toolkit)
3. Click "Violation Scanner" tab
4. Upload truck photo
5. AI finds violations
6. Review fix instructions
7. Track improvement over time
```

### Journey 4: Vegas Location Research
```
1. Login (/login)
2. Navigate to Vegas Intelligence (/vegas-intelligence)
3. Click "Location Map" tab
4. Explore 50+ locations on map
5. Click "Events Calendar" tab
6. Filter events by type
7. Export PDF intelligence report
```

---

## 🔗 **NAVIGATION STRUCTURE**

### Main Navigation (Logged Out)
```
Home | Pricing | Why ON1ON | Login | Sign Up
```

### Main Navigation (Logged In)
```
Dashboard | Revenue Scan | Vegas Intelligence | Compliance | Settings
```

### Dashboard Quick Links
```
- Start New Revenue Scan
- View Reports
- Vegas Intelligence
- Compliance Toolkit
- AI Advisor
- Account Settings
```

### Vegas Intelligence Tabs
```
- Location Map (50+ locations)
- Events Calendar (100+ events)
- Permit Database
- Competition Analysis
```

### Compliance Toolkit Tabs
```
- Permit Dashboard
- Documents
- Compliance Checklist
- Violation Scanner ⭐ (AI photo analysis)
- Reminders
- Forms Library
- Violation History
- Educational Resources
```

---

## 📱 **MOBILE NAVIGATION**

All routes are fully responsive and work on mobile devices.

**Special mobile features:**
- Hamburger menu
- Bottom navigation bar (key actions)
- Swipe gestures
- Touch-friendly buttons (min 44px)
- Optimized maps for mobile

---

## 🎨 **ROUTE COLORS & BRANDING**

### Vegas Intelligence
- **Primary**: Blue gradient (#2563eb → #7c3aed)
- **Accent**: Purple
- **Icon**: Map pin
- **Vibe**: Professional, data-driven

### Compliance Toolkit
- **Primary**: Green gradient (#16a34a → #059669)
- **Accent**: Emerald
- **Icon**: Shield
- **Vibe**: Safety, trust

### Revenue Scan
- **Primary**: Orange gradient (#ea580c → #dc2626)
- **Accent**: Red
- **Icon**: Camera
- **Vibe**: Action, opportunity

---

## ⚡ **QUICK ACCESS COMMANDS**

### For Development:
```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Run tests
npm run test:e2e

# Type check
npm run typecheck
```

### For Testing Routes:
```bash
# Vegas Intelligence
open http://localhost:5173/vegas-intelligence

# Compliance Toolkit
open http://localhost:5173/compliance-toolkit

# Revenue Scan
open http://localhost:5173/revenue-scan

# Dashboard
open http://localhost:5173/dashboard
```

---

## 🔒 **ROUTE PROTECTION**

### Public Routes (No Auth Required)
- `/`
- `/landing`
- `/why-on1on`
- `/pricing`
- `/pricing-detailed`
- `/demo-booking`
- `/terms`
- `/privacy`
- `/login`
- `/signup`
- `/reset-password`

### Protected Routes (Auth Required)
- `/dashboard`
- `/settings`
- `/preferences`
- `/billing`
- `/my-reports`
- `/analytics`
- `/revenue-scan`
- `/results`
- `/ai-advisor`
- `/vegas-intelligence` ⭐
- `/compliance-toolkit` ⭐
- `/violation-database`
- `/success`
- `/referrals`
- `/onboarding`

**Note**: Unauthenticated users attempting to access protected routes will be redirected to `/login`.

---

## 🎯 **MOST IMPORTANT ROUTES**

### For Users:
1. `/vegas-intelligence` - Find profitable locations
2. `/compliance-toolkit` - Avoid fines
3. `/revenue-scan` - Analyze revenue potential
4. `/dashboard` - Central hub

### For Growth:
1. `/pricing` - Convert free to paid
2. `/demo-booking` - Enterprise sales
3. `/referrals` - Viral growth
4. `/` - First impression

### For Retention:
1. `/analytics` - Show value
2. `/my-reports` - Historical data
3. `/ai-advisor` - Ongoing guidance
4. `/preferences` - Customization

---

## 🚀 **READY TO EXPLORE**

**Start your local dev server:**
```bash
npm run dev
```

**Then visit:**
- http://localhost:5173/vegas-intelligence
- http://localhost:5173/compliance-toolkit

**Both modules are fully functional and ready to test!**

---

**Questions about routes?**
Check the main routing file: `/src/App.tsx`

**Need help?**
Email: support@on1on.live
