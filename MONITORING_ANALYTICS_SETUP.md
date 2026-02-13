# Monitoring & Analytics Setup Guide

Complete setup for production monitoring, analytics, and observability.

---

## Overview

This guide covers:
1. Error tracking and debugging
2. Performance monitoring
3. User analytics
4. Uptime monitoring
5. Business metrics tracking

---

## 1. Error Tracking: Sentry

### Why Sentry?
- Real-time error tracking
- Stack traces with source maps
- User impact tracking
- Performance monitoring
- Free tier: 5K errors/month

### Setup

#### Step 1: Create Sentry Project

1. Go to [https://sentry.io/signup](https://sentry.io/signup)
2. Create account or sign in
3. Click **Create Project**
4. Select platform: **React**
5. Name: `on1on-production`
6. Copy your DSN (looks like: `https://xxx@yyy.ingest.sentry.io/zzz`)

#### Step 2: Add to Netlify

In Netlify → Environment variables:

```bash
VITE_SENTRY_DSN=https://your_key@o123456.ingest.sentry.io/789
VITE_APP_VERSION=1.0.0
```

#### Step 3: Already Integrated!

Sentry is already configured in `src/main.tsx`:

```typescript
if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration()
    ],
    tracesSampleRate: 1.0,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0
  });
}
```

#### Step 4: Configure Alerts

In Sentry dashboard:

1. Go to **Alerts** → **Create Alert**
2. Alert conditions:
   - New issue appears
   - Error rate > 10 errors/minute
   - Performance degradation > 2s
3. Notifications: Email + Slack

### Features Enabled

- **Error tracking** - All unhandled exceptions
- **Performance monitoring** - Page load times, API calls
- **Session replay** - Watch user sessions when errors occur
- **Breadcrumbs** - User actions leading to errors
- **Release tracking** - Track errors by version

---

## 2. User Analytics

### Option A: Plausible (Recommended - Privacy-First)

#### Why Plausible?
- GDPR compliant (no cookie banner needed)
- Lightweight (< 1KB)
- Simple, beautiful dashboards
- No personal data collection

#### Setup

1. Sign up at [https://plausible.io](https://plausible.io)
2. Add site: `on1on.live`
3. Get script snippet

#### Add to index.html

Open `/tmp/cc-agent/61468358/project/index.html` and add to `<head>`:

```html
<script defer data-domain="on1on.live" src="https://plausible.io/js/script.js"></script>
```

#### Track Custom Events

Already configured in `src/lib/analytics.ts`:

```typescript
// Track custom events
trackEvent('scan_completed', { revenue: 1500 });
trackEvent('subscription_started', { plan: 'Pro' });
trackEvent('demo_booked', { source: 'landing_page' });
```

#### Plausible Dashboard

View at: `https://plausible.io/on1on.live`

Metrics tracked:
- Unique visitors
- Page views
- Bounce rate
- Top pages
- Traffic sources
- Custom goals (conversions)

---

### Option B: Google Analytics 4

#### Setup (if you prefer Google Analytics)

1. Create GA4 property at [https://analytics.google.com](https://analytics.google.com)
2. Get Measurement ID (looks like: `G-XXXXXXXXXX`)

#### Add to index.html

```html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

Note: GA4 requires cookie consent banner for GDPR compliance.

---

## 3. Uptime Monitoring

### Option A: Better Uptime (Recommended)

#### Why Better Uptime?
- Free tier: 10 monitors
- 30-second checks
- Status page included
- Incident management
- Beautiful alerts

#### Setup

1. Sign up at [https://betteruptime.com](https://betteruptime.com)
2. Add monitor:
   - **URL:** `https://on1on.live`
   - **Name:** ON1ON Production
   - **Check frequency:** 60 seconds
   - **Expected status:** 200

3. Configure alert channels:
   - Email: your-email@example.com
   - SMS: +1-555-0100
   - Slack webhook (optional)

#### Create Status Page

1. Go to Status Pages → Create
2. Domain: `status.on1on.live`
3. Add monitors to display
4. Customize branding
5. Configure DNS:

```
Type    Name      Value
CNAME   status    betteruptime.com
```

#### Monitors to Add

```
1. Website: https://on1on.live
2. API Health: https://on1on.live/api/health
3. Supabase: https://your-project.supabase.co
4. Edge Functions: https://your-project.supabase.co/functions/v1/health
```

---

### Option B: UptimeRobot (Alternative Free Option)

1. Sign up at [https://uptimerobot.com](https://uptimerobot.com)
2. Add HTTP monitor: `https://on1on.live`
3. Interval: 5 minutes (free tier)
4. Alert contacts: Email/SMS

---

## 4. Performance Monitoring

### Already Built-In!

Performance monitoring is already integrated in `src/lib/performance.ts` and `src/lib/webVitals.ts`.

### Core Web Vitals Tracking

Automatically tracks:
- **LCP** (Largest Contentful Paint) - Target: < 2.5s
- **FID** (First Input Delay) - Target: < 100ms
- **CLS** (Cumulative Layout Shift) - Target: < 0.1

### View Performance Data

#### In Sentry
- Go to **Performance** tab
- View transaction details
- Identify slow pages/API calls

#### In Browser DevTools
- Open DevTools → Performance
- Record page load
- Analyze bottlenecks

### Performance Budget

Defined in `performance-budget.json`:

```json
{
  "timings": {
    "firstContentfulPaint": 1500,
    "largestContentfulPaint": 2500,
    "timeToInteractive": 3500,
    "totalBlockingTime": 300
  },
  "resourceSizes": {
    "total": 300,
    "script": 150,
    "stylesheet": 50
  }
}
```

### Monitor Bundle Size

Run on every build:

```bash
npm run build
du -h dist/assets/*.js | sort -h
```

Target: Main bundle < 150KB gzipped

---

## 5. Business Metrics Dashboard

### Supabase Analytics

#### Revenue Metrics

Query total MRR:

```sql
SELECT
  SUM(amount / 100) as total_mrr,
  COUNT(DISTINCT user_id) as active_subscribers,
  DATE_TRUNC('month', created_at) as month
FROM purchases
WHERE status = 'active'
GROUP BY month
ORDER BY month DESC;
```

#### User Metrics

```sql
SELECT
  COUNT(*) as total_users,
  COUNT(CASE WHEN email_confirmed_at IS NOT NULL THEN 1 END) as confirmed_users,
  COUNT(CASE WHEN created_at > NOW() - INTERVAL '7 days' THEN 1 END) as users_last_7_days
FROM auth.users;
```

#### Conversion Funnel

```sql
WITH funnel AS (
  SELECT
    COUNT(DISTINCT user_id) as signups,
    COUNT(DISTINCT CASE WHEN scans > 0 THEN user_id END) as completed_scan,
    COUNT(DISTINCT CASE WHEN subscription_tier IS NOT NULL THEN user_id END) as subscribed
  FROM user_profiles
)
SELECT
  signups,
  completed_scan,
  subscribed,
  ROUND(100.0 * completed_scan / signups, 2) as scan_rate,
  ROUND(100.0 * subscribed / signups, 2) as conversion_rate
FROM funnel;
```

### Create Analytics Dashboard

Use Supabase Studio:

1. Go to SQL Editor
2. Create saved queries for key metrics
3. Schedule reports (weekly email)

---

## 6. Live Chat Setup

### Why Add Live Chat?
- 20-30% conversion boost
- Real-time support
- Capture high-intent leads

### Option A: Intercom (Recommended)

#### Setup

1. Sign up at [https://www.intercom.com](https://www.intercom.com)
2. Create workspace
3. Get App ID from Settings → Installation

#### Add to Netlify

```bash
VITE_LIVECHAT_ENABLED=true
VITE_LIVECHAT_PROVIDER=intercom
VITE_LIVECHAT_APP_ID=your_app_id
```

#### Already Integrated!

Live chat is in `src/components/LiveChat.tsx` and automatically loads when configured.

#### Configure Intercom

1. Set business hours
2. Create welcome message
3. Set up auto-responses
4. Add team members
5. Create help articles

---

### Option B: Crisp Chat (Free Alternative)

1. Sign up at [https://crisp.chat](https://crisp.chat)
2. Get website ID
3. Update `src/components/LiveChat.tsx` to use Crisp script

---

## 7. Email Monitoring

### Track Email Deliverability

If using Resend for emails:

1. Go to [https://resend.com/dashboard](https://resend.com/dashboard)
2. Check:
   - Delivery rate (target: > 98%)
   - Open rate (target: > 20%)
   - Bounce rate (target: < 2%)
   - Spam complaints (target: < 0.1%)

### Email Alerts

Set up alerts for:
- Delivery failures > 5%
- Bounce rate spike
- Domain reputation issues

---

## 8. Database Monitoring

### Supabase Dashboard

Monitor in Supabase → Reports:

1. **Database Health**
   - CPU usage (target: < 70%)
   - Memory usage (target: < 80%)
   - Connections (target: < 80% of limit)

2. **API Usage**
   - Requests per minute
   - Error rate (target: < 1%)
   - Response time (target: < 100ms)

3. **Storage**
   - Database size
   - Storage usage
   - Bandwidth

### Set Up Alerts

In Supabase dashboard:
- Alert when database CPU > 80%
- Alert when storage > 80% full
- Alert when API error rate > 5%

---

## 9. Security Monitoring

### Supabase Auth Logs

Monitor for:
- Failed login attempts (potential attacks)
- Unusual signup patterns
- Token refresh failures

Query recent failed logins:

```sql
SELECT
  email,
  COUNT(*) as failed_attempts,
  MAX(created_at) as last_attempt
FROM auth.audit_log_entries
WHERE action = 'login'
  AND error_message IS NOT NULL
  AND created_at > NOW() - INTERVAL '1 hour'
GROUP BY email
HAVING COUNT(*) > 5;
```

### Set Up Security Alerts

Alert on:
- > 10 failed logins from same IP in 5 minutes
- Unusual geographic login patterns
- Multiple account signups from same IP

---

## 10. Stripe Monitoring

### Stripe Dashboard

Monitor at [https://dashboard.stripe.com](https://dashboard.stripe.com):

1. **Revenue Metrics**
   - MRR (Monthly Recurring Revenue)
   - Churn rate
   - Failed payments

2. **Webhook Health**
   - Go to Developers → Webhooks
   - Check success rate (target: > 99%)
   - Monitor response times

### Set Up Stripe Alerts

In Stripe → Settings → Notifications:

- Failed payments > $100
- Webhook failures
- Disputed charges
- High refund rate

---

## 11. Monitoring Dashboard Setup

### Create Centralized Dashboard

Use tools like:

#### Option A: Grafana Cloud (Free Tier)
- Combine all metrics in one place
- Custom dashboards
- Alerts and notifications

#### Option B: Datadog (14-day trial, then paid)
- Full-stack monitoring
- APM, logs, traces
- Machine learning alerts

#### Option C: Build Custom Dashboard

Use Supabase + React to build internal dashboard:

```typescript
// Dashboard metrics endpoint
const metrics = {
  users: {
    total: await getUserCount(),
    active: await getActiveUsers(),
    new_today: await getNewUsers(1)
  },
  revenue: {
    mrr: await getMRR(),
    churn: await getChurnRate(),
    ltv: await getLTV()
  },
  performance: {
    uptime: await getUptime(),
    avg_response: await getAvgResponseTime(),
    error_rate: await getErrorRate()
  }
};
```

---

## 12. Alert Channels Setup

### Slack Integration

Create Slack channel: `#on1on-alerts`

Connect services:
1. Sentry → Slack webhook
2. Better Uptime → Slack
3. Stripe → Slack
4. GitHub Actions → Slack

### Email Alerts

Set up alerts to: `alerts@on1on.live`

Forward to:
- Engineering: tech@on1on.live
- Business: business@on1on.live

### SMS Alerts (Critical Only)

Use for:
- Site down > 5 minutes
- Database down
- Payment system failure

---

## 13. Weekly Reports

### Automated Reports

Set up weekly email reports for:

1. **Business Metrics** (Every Monday 9am)
   - New users
   - Revenue
   - Churn
   - Key conversions

2. **Technical Health** (Every Monday 9am)
   - Uptime %
   - Error rate
   - Performance metrics
   - Security incidents

3. **User Behavior** (Every Wednesday)
   - Top pages
   - User journeys
   - Feature usage
   - Drop-off points

---

## 14. Monitoring Checklist

### Daily Checks
- [ ] Check Sentry for new errors
- [ ] Review uptime status
- [ ] Check Stripe for failed payments
- [ ] Review support chat inquiries

### Weekly Checks
- [ ] Review analytics trends
- [ ] Check performance metrics
- [ ] Review security logs
- [ ] Analyze user feedback
- [ ] Check database performance

### Monthly Checks
- [ ] Review all monitoring costs
- [ ] Analyze conversion funnel
- [ ] Check bundle sizes
- [ ] Review API usage
- [ ] Security audit
- [ ] Backup verification

---

## 15. Quick Setup Checklist

To get monitoring up and running quickly:

### Must Have (Day 1)
- [ ] Sentry error tracking
- [ ] Better Uptime monitoring
- [ ] Plausible analytics
- [ ] Supabase alerts

### Should Have (Week 1)
- [ ] Live chat (Intercom)
- [ ] Slack alerts
- [ ] Stripe monitoring
- [ ] Weekly reports

### Nice to Have (Month 1)
- [ ] Custom dashboard
- [ ] Session replay
- [ ] A/B testing
- [ ] User feedback system

---

## Cost Summary

### Free Tier Options
- **Sentry:** Free up to 5K errors/month
- **Plausible:** $9/month (100K pageviews)
- **Better Uptime:** Free up to 10 monitors
- **Supabase:** Free tier included

### Paid Options (If Needed)
- **Intercom:** $74/month
- **Datadog:** $15/host/month
- **PagerDuty:** $21/user/month

**Recommended Starting Budget:** $100-150/month

---

## Summary

Your monitoring stack includes:

1. **Error Tracking:** Sentry
2. **Analytics:** Plausible
3. **Uptime:** Better Uptime
4. **Performance:** Built-in + Sentry
5. **Live Chat:** Intercom
6. **Business Metrics:** Supabase + Stripe
7. **Alerts:** Slack + Email + SMS

**Status:** Production-Ready Monitoring

**Last Updated:** January 4, 2026
