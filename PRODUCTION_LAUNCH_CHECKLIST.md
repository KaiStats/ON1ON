# Production Launch Checklist

Complete pre-launch, launch, and post-launch checklist for ON1ON.

---

## Pre-Launch Checklist

### Infrastructure Setup

#### Netlify Configuration
- [ ] Site connected to GitHub repo (KaiStats/ON1ON)
- [ ] Build command: `npm run build`
- [ ] Publish directory: `dist`
- [ ] All environment variables configured
- [ ] Custom domain configured: `on1on.live`
- [ ] WWW redirect configured
- [ ] HTTPS enabled and forced
- [ ] DNS records properly configured
- [ ] Build hooks created (optional)
- [ ] Deploy previews enabled for PRs

#### Supabase Configuration
- [ ] Database migrations all applied
- [ ] RLS policies enabled on all tables
- [ ] Storage buckets configured with policies
- [ ] Authentication providers enabled
- [ ] Email templates configured
- [ ] Edge functions deployed
- [ ] API rate limiting configured
- [ ] Backup schedule verified
- [ ] Server-side secrets configured:
  - [ ] OPENAI_API_KEY
  - [ ] ANTHROPIC_API_KEY
  - [ ] TAVILY_API_KEY
  - [ ] STRIPE_SECRET_KEY
  - [ ] STRIPE_WEBHOOK_SECRET
  - [ ] RESEND_API_KEY (if using email)

#### Stripe Configuration
- [ ] Stripe account in live mode (not test)
- [ ] All products created with pricing
- [ ] Price IDs added to environment variables
- [ ] Price IDs added to database (pricing_tiers table)
- [ ] Webhook endpoint configured
- [ ] Webhook secret added to Supabase
- [ ] Payment flow tested end-to-end
- [ ] Refund policy configured
- [ ] Email receipts enabled
- [ ] Tax settings configured (if applicable)
- [ ] Customer portal enabled

---

### Code Quality

#### Testing
- [ ] All unit tests passing: `npm run test`
- [ ] All E2E tests passing: `npm run test:e2e`
- [ ] Critical flows tested: `npm run test:critical`
- [ ] Mobile tests passing: `npm run test:mobile`
- [ ] Security tests passing: `npm run test:security`
- [ ] Performance tests passing: `npm run test:performance`
- [ ] No console errors in production build
- [ ] All TypeScript errors resolved: `npm run typecheck`

#### Code Review
- [ ] No hardcoded API keys in code
- [ ] No debug/console.log statements
- [ ] No TODO/FIXME comments in critical paths
- [ ] All placeholder text replaced with real content
- [ ] All images optimized
- [ ] No unused dependencies
- [ ] Bundle size within budget (< 300KB total)
- [ ] Code passes linting: `npm run lint`

---

### Security

#### Authentication & Authorization
- [ ] Password requirements enforced (min 8 chars, complexity)
- [ ] Rate limiting on auth endpoints
- [ ] Brute force protection enabled
- [ ] Account lockout after failed attempts
- [ ] Password reset flow tested
- [ ] Email verification tested (if enabled)
- [ ] Session timeout configured (30 minutes)
- [ ] Secure cookie settings
- [ ] CSRF protection enabled

#### API Security
- [ ] All API endpoints require authentication (except public routes)
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection (input sanitization)
- [ ] CORS properly configured
- [ ] Rate limiting on all endpoints
- [ ] API keys stored server-side only
- [ ] No sensitive data in error messages

#### Database Security
- [ ] All tables have RLS enabled
- [ ] No policies with `USING (true)`
- [ ] Foreign keys have indexes
- [ ] No exposed admin endpoints
- [ ] Backup encryption enabled
- [ ] Connection pooling configured
- [ ] Query timeouts set

#### Infrastructure Security
- [ ] HTTPS enforced (HTTP → HTTPS redirect)
- [ ] Security headers configured:
  - [ ] X-Frame-Options: DENY
  - [ ] X-XSS-Protection: 1; mode=block
  - [ ] X-Content-Type-Options: nosniff
  - [ ] Referrer-Policy: strict-origin-when-cross-origin
  - [ ] Content-Security-Policy configured
- [ ] Secrets not in repository
- [ ] `.env` in `.gitignore`
- [ ] No secrets in Netlify build logs

---

### Performance

#### Page Load Performance
- [ ] LCP < 2.5s (Largest Contentful Paint)
- [ ] FID < 100ms (First Input Delay)
- [ ] CLS < 0.1 (Cumulative Layout Shift)
- [ ] TTFB < 600ms (Time To First Byte)
- [ ] Total page weight < 2MB
- [ ] JavaScript bundle < 150KB (gzipped)
- [ ] CSS bundle < 50KB (gzipped)
- [ ] Images lazy loaded
- [ ] Fonts optimized (woff2 format)

#### Optimization
- [ ] Code splitting implemented
- [ ] Route-based lazy loading
- [ ] Image optimization (WebP with fallbacks)
- [ ] Asset caching configured (1 year for static assets)
- [ ] Compression enabled (gzip/brotli)
- [ ] CDN configured for static assets
- [ ] Database queries optimized (no N+1)
- [ ] API response times < 200ms

---

### Content & Legal

#### Content Review
- [ ] All copy proofread (no typos)
- [ ] All placeholder images replaced
- [ ] Company name/branding consistent
- [ ] Contact information correct:
  - [ ] Email: support@on1on.live
  - [ ] Phone number (if applicable)
  - [ ] Business address (if applicable)
- [ ] Calendly link works: VITE_CALENDLY_URL
- [ ] Social media links (if added)
- [ ] Pricing accurate and matches Stripe
- [ ] Feature descriptions accurate
- [ ] Testimonials/case studies (if added)

#### Legal Pages
- [ ] Terms of Service reviewed and accurate
- [ ] Privacy Policy reviewed and accurate
- [ ] Cookie policy (if using cookies)
- [ ] Refund policy clearly stated
- [ ] GDPR compliance (if targeting EU)
- [ ] CCPA compliance (if targeting California)
- [ ] Footer links all working
- [ ] Legal pages accessible from all pages

---

### Monitoring & Analytics

#### Error Tracking
- [ ] Sentry configured and testing
- [ ] Error alerts set up (email/Slack)
- [ ] Source maps uploaded to Sentry
- [ ] Release tracking enabled
- [ ] Session replay enabled

#### Analytics
- [ ] Plausible or Google Analytics installed
- [ ] Custom events tracking:
  - [ ] Scan completed
  - [ ] Demo booked
  - [ ] Subscription started
  - [ ] Upgrade completed
- [ ] Conversion goals configured
- [ ] Funnel analysis set up

#### Uptime Monitoring
- [ ] Better Uptime or UptimeRobot configured
- [ ] Main site monitoring (on1on.live)
- [ ] API health check endpoint
- [ ] Alert contacts configured (email/SMS)
- [ ] Status page created (optional)
- [ ] Check interval: 1-5 minutes

#### Performance Monitoring
- [ ] Lighthouse CI configured
- [ ] Core Web Vitals tracking
- [ ] Performance budget defined
- [ ] Slow query alerts (database)

---

### Email & Communications

#### Transactional Emails
- [ ] Email service configured (Resend/SendGrid)
- [ ] Welcome email tested
- [ ] Password reset email tested
- [ ] Invoice/receipt email tested
- [ ] Trial reminder emails (if applicable)
- [ ] Subscription renewal reminders
- [ ] Email templates branded
- [ ] Unsubscribe links work
- [ ] From address: no-reply@on1on.live
- [ ] SPF/DKIM/DMARC configured

#### SMS (If Applicable)
- [ ] Twilio configured
- [ ] SMS consent collected
- [ ] SMS templates approved
- [ ] Opt-out mechanism works
- [ ] Rate limiting on SMS

---

### User Experience

#### Cross-Browser Testing
- [ ] Chrome (latest) ✓
- [ ] Firefox (latest) ✓
- [ ] Safari (latest) ✓
- [ ] Edge (latest) ✓
- [ ] Mobile Safari (iOS) ✓
- [ ] Mobile Chrome (Android) ✓

#### Mobile Responsiveness
- [ ] All pages responsive (320px - 2560px)
- [ ] Touch targets ≥ 44x44px
- [ ] Text readable (≥ 16px base font)
- [ ] No horizontal scrolling
- [ ] Forms work on mobile
- [ ] Keyboard navigation works
- [ ] Payment flow works on mobile

#### Accessibility
- [ ] Color contrast ratio ≥ 4.5:1
- [ ] All images have alt text
- [ ] Form labels properly associated
- [ ] Keyboard navigation works
- [ ] Screen reader tested (optional)
- [ ] Focus indicators visible
- [ ] ARIA labels where needed
- [ ] Skip to main content link

#### User Flows
- [ ] Signup flow works smoothly
- [ ] Login flow works smoothly
- [ ] Password reset works
- [ ] First scan experience polished
- [ ] Results page displays correctly
- [ ] Upgrade flow works
- [ ] Subscription management works
- [ ] Account deletion works
- [ ] Demo booking flow works
- [ ] 404 page works
- [ ] Error pages styled

---

### Third-Party Integrations

#### Calendly
- [ ] Calendly URL configured
- [ ] Booking widget loads correctly
- [ ] Webhook configured (if using)
- [ ] Confirmation emails work
- [ ] Calendar integration works

#### Stripe
- [ ] Checkout flow tested
- [ ] Payment succeeded
- [ ] Subscription created in database
- [ ] Invoice generated
- [ ] Customer portal accessible
- [ ] Webhooks receiving events
- [ ] Refund flow works

#### Live Chat (If Enabled)
- [ ] Intercom/Crisp installed
- [ ] Widget loads correctly
- [ ] Auto-messages configured
- [ ] Business hours set
- [ ] Team members added
- [ ] Mobile works

---

### CI/CD

#### GitHub Actions
- [ ] CI pipeline passing on main branch
- [ ] Tests run on every PR
- [ ] Build succeeds
- [ ] Security checks passing
- [ ] Branch protection enabled on main
- [ ] PR reviews required
- [ ] Status checks required before merge

#### Deployment
- [ ] Automatic deploys from main branch
- [ ] Deploy previews for PRs
- [ ] Build notifications (Slack/email)
- [ ] Rollback strategy defined
- [ ] Staging environment (optional)

---

## Launch Day Checklist

### Morning (Before Launch)

#### Final Tests
- [ ] Run full test suite: `npm run test:all`
- [ ] Manual smoke test of critical paths
- [ ] Test payment with real card (refund after)
- [ ] Test email sending
- [ ] Check all monitoring systems online
- [ ] Verify error tracking works
- [ ] Check uptime monitor active

#### Team Preparation
- [ ] Support team briefed
- [ ] Escalation path defined
- [ ] Launch announcement ready
- [ ] Social media posts scheduled
- [ ] Email to waiting list (if applicable)
- [ ] Press kit ready (if applicable)

### Launch Time

#### Deploy
- [ ] Create git tag: `v1.0.0`
- [ ] Push to main branch
- [ ] Monitor Netlify deployment
- [ ] Wait for deploy to complete
- [ ] Check site is live at on1on.live

#### Verification (First 15 Minutes)
- [ ] Homepage loads correctly
- [ ] Sign up a test account
- [ ] Complete a revenue scan
- [ ] Test subscription purchase
- [ ] Verify payment received in Stripe
- [ ] Check database entries created
- [ ] Test email notifications
- [ ] Check analytics tracking pageview
- [ ] Verify error tracking active
- [ ] Check mobile site

#### Monitoring (First Hour)
- [ ] Monitor error rates in Sentry
- [ ] Watch uptime status
- [ ] Check analytics for traffic
- [ ] Monitor Stripe for payments
- [ ] Watch support chat for questions
- [ ] Check server performance metrics
- [ ] Monitor database load

---

## Post-Launch Checklist

### First 24 Hours

#### Active Monitoring
- [ ] Check error rate every 2 hours
- [ ] Monitor uptime status
- [ ] Watch for payment issues
- [ ] Respond to support inquiries < 2 hours
- [ ] Check conversion rates
- [ ] Monitor user feedback
- [ ] Watch for performance issues

#### Metrics to Track
- [ ] Unique visitors
- [ ] Signup conversion rate
- [ ] Scan completion rate
- [ ] Payment success rate
- [ ] Error rate
- [ ] Average response time
- [ ] Bounce rate

### First Week

#### Daily Tasks
- [ ] Review error logs
- [ ] Check user feedback
- [ ] Monitor key metrics
- [ ] Review support tickets
- [ ] Check payment success rate
- [ ] Analyze user behavior
- [ ] Review security logs

#### Optimization
- [ ] Identify drop-off points in funnel
- [ ] Fix critical bugs immediately
- [ ] Improve slow pages (if any)
- [ ] Optimize high-traffic pages
- [ ] Refine email copy based on open rates
- [ ] Adjust pricing messaging (if needed)

### First Month

#### Analysis
- [ ] Complete metrics review:
  - User acquisition
  - Activation rate
  - Retention rate
  - Revenue
  - Churn rate
- [ ] Customer interviews (5-10 users)
- [ ] Feature usage analysis
- [ ] Cohort analysis
- [ ] Conversion funnel optimization

#### Improvements
- [ ] Address top user complaints
- [ ] Fix most common errors
- [ ] Optimize slowest pages
- [ ] Improve lowest converting pages
- [ ] Add most requested features
- [ ] Refine onboarding based on data

---

## Emergency Procedures

### Site Down

1. Check Netlify status
2. Check Supabase status
3. Check domain DNS
4. Review recent deployments
5. Rollback if needed
6. Post status update
7. Notify users via email/social

### Database Issues

1. Check Supabase dashboard
2. Review slow queries
3. Check connection pool
4. Scale resources if needed
5. Contact Supabase support
6. Enable maintenance mode if critical

### Payment Issues

1. Check Stripe status
2. Review webhook logs
3. Check Stripe keys valid
4. Test payment manually
5. Contact Stripe support
6. Notify affected users

### High Error Rate

1. Check Sentry for error details
2. Identify common error pattern
3. Hotfix critical issues
4. Deploy immediately
5. Monitor error rate drops
6. Post-mortem after resolution

---

## Success Metrics

### Week 1 Targets
- Uptime: > 99.5%
- Error rate: < 1%
- Avg response time: < 500ms
- Payment success rate: > 95%
- Support response time: < 2 hours

### Month 1 Targets
- 100+ signups
- 10+ paying customers
- 50+ completed scans
- < 5% churn rate
- NPS score: > 40

---

## Contacts & Resources

### Emergency Contacts
- **Engineering Lead:** [your-email]
- **DevOps:** [devops-email]
- **Support Lead:** [support-email]

### Service Status Pages
- Netlify: https://www.netlifystatus.com
- Supabase: https://status.supabase.com
- Stripe: https://status.stripe.com
- GitHub: https://www.githubstatus.com

### Documentation
- Deployment Guide: `/PRODUCTION_DEPLOYMENT_GUIDE.md`
- Monitoring Setup: `/MONITORING_ANALYTICS_SETUP.md`
- Security Architecture: `/SECURITY_ARCHITECTURE.md`

---

## Sign-Off

**Project:** ON1ON Production Launch
**Version:** 1.0.0
**Date:** _______________

**Approved By:**

- [ ] Engineering Lead: _______________ Date: _______
- [ ] Product Manager: _______________ Date: _______
- [ ] Security Review: _______________ Date: _______

---

## Notes

Use this space to track issues, decisions, or changes during launch:

```
[Date] - [Issue/Decision] - [Resolution/Action]

Example:
Jan 4, 2026 - Higher than expected traffic - Scaled Supabase to Pro plan
```

---

**Status:** Ready for Production Launch
**Last Updated:** January 4, 2026
