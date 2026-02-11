# 🚀 ON1ON.LIVE DEPLOYMENT CHECKLIST
## Print This & Check Off As You Go

**Deployment Date:** ________________
**Started At:** ________________
**Completed At:** ________________

---

## 📋 PRE-DEPLOYMENT VERIFICATION

- [ ] Code builds successfully locally (`npm run build`)
- [ ] All tests passing (`npm run test:e2e`)
- [ ] No console errors in development mode
- [ ] All features tested manually
- [ ] Database migrations applied and verified
- [ ] All secrets removed from code (check with `grep -r "sk_" src/`)

---

## 🔐 ENVIRONMENT VARIABLES (16 TOTAL)

### Core Application (3)
- [ ] **VITE_APP_URL**
  Value: `https://on1on.live`

- [ ] **VITE_SITE_URL**
  Value: `https://on1on.live`

- [ ] **VITE_ENABLE_PWA**
  Value: `true`

### Supabase (3)
- [ ] **VITE_SUPABASE_URL**
  Value: ___________________________________________

- [ ] **VITE_SUPABASE_ANON_KEY**
  Value: ___________________________________________

- [ ] **SUPABASE_SERVICE_ROLE_KEY** (Server-side only, not VITE_)
  Value: ___________________________________________

### Stripe (3)
- [ ] **VITE_STRIPE_PUBLISHABLE_KEY**
  Value: ___________________________________________

- [ ] **STRIPE_SECRET_KEY** (Server-side only, not VITE_)
  Value: ___________________________________________

- [ ] **STRIPE_WEBHOOK_SECRET** (Server-side only, not VITE_)
  Value: ___________________________________________

### OpenAI (1)
- [ ] **OPENAI_API_KEY** (Server-side only, not VITE_)
  Value: ___________________________________________

### Monitoring & Analytics (3)
- [ ] **VITE_SENTRY_DSN**
  Value: ___________________________________________

- [ ] **VITE_PLAUSIBLE_DOMAIN**
  Value: `on1on.live`

- [ ] **VITE_PLAUSIBLE_API_HOST**
  Value: `https://plausible.io`

### Optional Services (3)
- [ ] **VITE_CALENDLY_URL**
  Value: ___________________________________________

- [ ] **TWILIO_ACCOUNT_SID** (Server-side only, not VITE_)
  Value: ___________________________________________

- [ ] **TWILIO_AUTH_TOKEN** (Server-side only, not VITE_)
  Value: ___________________________________________

---

## 🔗 SERVICE URLS & DASHBOARDS

### Primary Services
- [ ] **Netlify Dashboard:**
  https://app.netlify.com/

- [ ] **Supabase Dashboard:**
  https://supabase.com/dashboard/project/_______

- [ ] **Stripe Dashboard:**
  https://dashboard.stripe.com/

### Monitoring & Analytics
- [ ] **Sentry Dashboard:**
  https://sentry.io/organizations/______/projects/

- [ ] **Plausible Dashboard:**
  https://plausible.io/on1on.live

- [ ] **Better Uptime:**
  https://betteruptime.com/

### Optional Services
- [ ] **Calendly Admin:**
  https://calendly.com/event_types/user/me

- [ ] **Twilio Console:**
  https://console.twilio.com/

---

## 🎯 DEPLOYMENT STEPS

### Phase 1: GitHub Setup
- [ ] Create GitHub repository
- [ ] Push code to main branch
- [ ] Verify all files pushed correctly
- [ ] Check GitHub Actions (if configured)

### Phase 2: Netlify Configuration
- [ ] Log into Netlify
- [ ] Click "Add new site" → "Import from Git"
- [ ] Connect to GitHub repository
- [ ] Configure build settings:
  - Build command: `npm run build`
  - Publish directory: `dist`
  - Node version: 18
- [ ] Add all 16 environment variables
- [ ] Enable "Auto publishing" for main branch
- [ ] Click "Deploy site"

### Phase 3: Domain Setup
- [ ] Add custom domain `on1on.live`
- [ ] Configure DNS records:
  - A record: `75.2.60.5`
  - CNAME www: `your-site.netlify.app`
- [ ] Wait for DNS propagation (use https://dnschecker.org)
- [ ] Enable HTTPS (auto-provisioned by Netlify)
- [ ] Verify SSL certificate active

### Phase 4: Supabase Configuration
- [ ] Verify all edge functions deployed
- [ ] Update Supabase site URL in dashboard:
  - Authentication → URL Configuration
  - Site URL: `https://on1on.live`
  - Redirect URLs: `https://on1on.live/**`
- [ ] Test OAuth redirect (Google sign-in)
- [ ] Verify RLS policies active
- [ ] Check database connection

### Phase 5: Stripe Setup
- [ ] Configure webhook endpoint:
  - URL: `https://on1on.live/.netlify/functions/stripe-webhook`
  - Events: All subscription events
- [ ] Copy webhook secret to Netlify env vars
- [ ] Test payment flow end-to-end
- [ ] Verify webhook deliveries in Stripe dashboard

### Phase 6: Monitoring Setup
- [ ] **Sentry:**
  - Create new project
  - Copy DSN to Netlify env vars
  - Test error reporting
  - Set up alerts

- [ ] **Plausible Analytics:**
  - Add site `on1on.live`
  - Verify script loading
  - Check real-time dashboard

- [ ] **Better Uptime:**
  - Create monitor for `https://on1on.live`
  - Set check interval: 1 minute
  - Configure alert channels
  - Test incident notifications

---

## ✅ POST-LAUNCH VERIFICATION

### Critical Functionality
- [ ] Homepage loads correctly
- [ ] Sign up flow works (create test account)
- [ ] Login flow works
- [ ] Password reset works
- [ ] Dashboard loads for authenticated user
- [ ] Stripe checkout works (use test card)
- [ ] Subscription status displays correctly
- [ ] Profile settings save correctly
- [ ] Logout works

### Technical Verification
- [ ] All pages load without 404 errors
- [ ] No console errors in browser
- [ ] Analytics tracking (check Plausible)
- [ ] Error monitoring working (check Sentry)
- [ ] Images load correctly
- [ ] Forms submit successfully
- [ ] Redirects work correctly
- [ ] PWA installable on mobile
- [ ] Site works on mobile devices
- [ ] Site works on desktop browsers

### Performance Checks
- [ ] Lighthouse score > 90 (use https://pagespeed.web.dev)
- [ ] Time to First Byte < 1s
- [ ] First Contentful Paint < 2s
- [ ] Time to Interactive < 3.5s
- [ ] No layout shift (CLS < 0.1)

### Security Verification
- [ ] HTTPS active and certificate valid
- [ ] Security headers present (check https://securityheaders.com)
- [ ] No exposed API keys in source code
- [ ] CSP headers configured
- [ ] CORS configured correctly

---

## 📞 EMERGENCY CONTACTS & RESOURCES

### Critical Issues
**Netlify Support:**
- Email: support@netlify.com
- Docs: https://docs.netlify.com

**Supabase Support:**
- Email: support@supabase.io
- Discord: https://discord.supabase.com
- Status: https://status.supabase.com

**Stripe Support:**
- Email: support@stripe.com
- Docs: https://stripe.com/docs
- Status: https://status.stripe.com

### Monitoring Alerts
**Sentry Issues:**
- Dashboard: https://sentry.io
- Docs: https://docs.sentry.io

**Better Uptime:**
- Dashboard: https://betteruptime.com
- Status page: https://status.betteruptime.com

### Quick Fixes

**Site Down?**
1. Check Better Uptime dashboard
2. Check Netlify deploy log
3. Check Sentry for errors
4. Verify DNS propagation

**Authentication Failing?**
1. Check Supabase dashboard for errors
2. Verify redirect URLs in Supabase
3. Check browser console for CORS errors
4. Verify environment variables in Netlify

**Payments Failing?**
1. Check Stripe dashboard for errors
2. Verify webhook endpoint active
3. Check webhook secret matches
4. Test with Stripe test cards

**Database Errors?**
1. Check Supabase logs
2. Verify RLS policies
3. Check for missing indexes
4. Verify connection limits

---

## 🎉 POST-LAUNCH TASKS

### Immediate (Within 1 Hour)
- [ ] Announce launch on social media
- [ ] Send email to beta testers
- [ ] Monitor Sentry for errors
- [ ] Watch Plausible for traffic
- [ ] Check Better Uptime dashboard

### First 24 Hours
- [ ] Review all error logs in Sentry
- [ ] Check conversion funnel in Plausible
- [ ] Monitor Stripe for payments
- [ ] Review user feedback/support tickets
- [ ] Fix any critical bugs immediately

### First Week
- [ ] Analyze user behavior patterns
- [ ] Identify drop-off points
- [ ] A/B test pricing page
- [ ] Optimize slow pages
- [ ] Set up weekly reporting

### Ongoing Maintenance
- [ ] Daily: Check error rates in Sentry
- [ ] Daily: Review uptime in Better Uptime
- [ ] Weekly: Review analytics in Plausible
- [ ] Weekly: Check Stripe revenue
- [ ] Monthly: Database backup verification
- [ ] Monthly: Security audit
- [ ] Quarterly: Performance optimization

---

## 🔒 ROLLBACK PLAN

**If Critical Issues Occur:**

1. **Immediate Rollback:**
   - [ ] Go to Netlify → Deploys
   - [ ] Find last working deploy
   - [ ] Click "Publish deploy"
   - [ ] Verify site working

2. **Database Rollback:**
   - [ ] Go to Supabase dashboard
   - [ ] Database → Backups
   - [ ] Restore last known good state
   - [ ] Verify data integrity

3. **Communication:**
   - [ ] Post status update on social media
   - [ ] Send email to active users
   - [ ] Update status page
   - [ ] Log incident in documentation

---

## 📝 NOTES & OBSERVATIONS

### Deployment Notes:
_____________________________________________
_____________________________________________
_____________________________________________

### Issues Encountered:
_____________________________________________
_____________________________________________
_____________________________________________

### Resolutions:
_____________________________________________
_____________________________________________
_____________________________________________

### Performance Baseline:
- Lighthouse Score: ________
- Load Time: ________
- Initial Users: ________
- Initial Revenue: ________

---

## ✨ SUCCESS CRITERIA

- [ ] **Site is live at https://on1on.live**
- [ ] **All 16 environment variables configured**
- [ ] **No critical errors in Sentry**
- [ ] **99%+ uptime in Better Uptime**
- [ ] **Analytics tracking correctly**
- [ ] **Payments processing successfully**
- [ ] **Users can sign up and subscribe**
- [ ] **Mobile experience works perfectly**
- [ ] **All monitoring systems active**
- [ ] **Emergency procedures documented**

---

**🎊 DEPLOYMENT COMPLETED!**

**Signed:** ___________________________
**Date:** ___________________________
**Time:** ___________________________

---

*Keep this checklist for reference. Update it as your infrastructure evolves.*
