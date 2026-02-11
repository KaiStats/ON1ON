# ✅ Production Deployment Checklist

**Print this and check off as you go!**

---

## Phase 1: Netlify Setup (30 min)

- [ ] Created Netlify account
- [ ] Connected GitHub repository (KaiStats/ON1ON)
- [ ] Set build command: `npm run build`
- [ ] Set publish directory: `dist`
- [ ] Added VITE_SUPABASE_URL
- [ ] Added VITE_SUPABASE_ANON_KEY
- [ ] Added VITE_STRIPE_PUBLISHABLE_KEY
- [ ] Added all 8 VITE_STRIPE_PRICE_* variables
- [ ] Added VITE_APP_URL
- [ ] Added VITE_CALENDLY_URL
- [ ] Deployed site successfully
- [ ] Added custom domain: on1on.live
- [ ] Configured DNS
- [ ] HTTPS enabled and working

**First deploy URL:** _______________________

---

## Phase 2: Supabase Configuration (10 min)

- [ ] Added OPENAI_API_KEY to Supabase secrets
- [ ] Added ANTHROPIC_API_KEY to Supabase secrets
- [ ] Added TAVILY_API_KEY to Supabase secrets
- [ ] Added STRIPE_SECRET_KEY to Supabase secrets
- [ ] Created Stripe webhook endpoint
- [ ] Added STRIPE_WEBHOOK_SECRET to Supabase
- [ ] Updated Supabase Auth Site URL to on1on.live
- [ ] Added redirect URLs to Supabase Auth

**Stripe Webhook URL:** _______________________

---

## Phase 3: Sentry Setup (5 min)

- [ ] Created Sentry account
- [ ] Created project: on1on-live
- [ ] Copied DSN
- [ ] Added VITE_SENTRY_DSN to Netlify
- [ ] Added VITE_SENTRY_ENVIRONMENT=production
- [ ] Redeployed site
- [ ] Verified Sentry receiving data

**Sentry DSN:** _______________________

---

## Phase 4: Plausible Analytics (5 min)

- [ ] Created Plausible account
- [ ] Added website: on1on.live
- [ ] Updated index.html with Plausible script
- [ ] Committed and pushed changes
- [ ] Verified analytics tracking

**Plausible Dashboard:** https://plausible.io/on1on.live

---

## Phase 5: Better Uptime (5 min)

- [ ] Created Better Uptime account
- [ ] Created monitor for on1on.live
- [ ] Set check frequency: 3 minutes
- [ ] Created status page
- [ ] Configured alert notifications
- [ ] Verified monitor is UP

**Status Page:** _______________________

---

## Phase 6: Verification Testing (45 min)

### Core Features (15 min)
- [ ] Homepage loads
- [ ] Signup works
- [ ] Login works
- [ ] Password reset works
- [ ] Dashboard loads
- [ ] Navigation works

### Payments (10 min)
- [ ] Pricing page displays
- [ ] Stripe checkout loads
- [ ] Test payment completes (4242 4242 4242 4242)
- [ ] Success page shows
- [ ] Subscription appears in dashboard
- [ ] Email confirmation received

### AI Features (5 min)
- [ ] Revenue scan works
- [ ] AI Advisor responds
- [ ] Results load < 10 seconds

### Monitoring (5 min)
- [ ] Sentry shows sessions
- [ ] Plausible shows pageviews
- [ ] Better Uptime shows UP status
- [ ] No critical errors in any system

### Security (10 min)
- [ ] HTTPS enforced
- [ ] Security headers A+ rating
- [ ] No secrets in page source
- [ ] RLS working (tested)
- [ ] Rate limiting working

---

## 🎉 Launch Complete!

**Date Launched:** _______________________

**Time Taken:** _______ hours

**Issues Found:** _______________________

**Notes:**
_______________________________________
_______________________________________
_______________________________________

---

## Post-Launch (24 Hours)

- [ ] Monitored Sentry for errors
- [ ] Checked Better Uptime for downtime
- [ ] Reviewed analytics in Plausible
- [ ] Tested on mobile device
- [ ] Shared with first beta users

---

## Week 1 Tasks

- [ ] Review error patterns in Sentry
- [ ] Analyze user behavior in Plausible
- [ ] Monitor response times
- [ ] Check Stripe webhook logs
- [ ] Verify email deliverability

---

## Emergency Contacts

**Netlify Support:** support@netlify.com
**Supabase Support:** support@supabase.com
**Stripe Support:** https://support.stripe.com

**DNS Provider:** _______________________
**Domain Registrar:** _______________________

---

**Deployment completed by:** _______________________

**Sign off:** _____________________ Date: _______
