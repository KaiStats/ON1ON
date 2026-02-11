# Production Deployment Guide

Complete guide to deploying ON1ON to production with all systems configured.

## Repository

**GitHub:** https://github.com/KaiStats/ON1ON

---

## Step 1: Netlify Deployment

### 1.1 Connect to Netlify

1. Go to [https://app.netlify.com](https://app.netlify.com)
2. Click **"Add new site"** → **"Import an existing project"**
3. Choose **GitHub** and authorize Netlify
4. Select repository: **KaiStats/ON1ON**
5. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Branch:** `main`

### 1.2 Configure Environment Variables

In Netlify → Site settings → Environment variables, add:

#### Required Variables

```bash
# Supabase Configuration (Public - Safe for Client)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# App Configuration
VITE_APP_URL=https://on1on.live
VITE_APP_DOMAIN=on1on.live
VITE_APP_VERSION=1.0.0

# Calendly Integration
VITE_CALENDLY_URL=https://calendly.com/on1on/demo

# Stripe Configuration (Publishable Key - Safe for Client)
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...

# Stripe Beta Pricing (Get from https://dashboard.stripe.com/products)
VITE_STRIPE_PRICE_STARTER_MONTHLY=price_...
VITE_STRIPE_PRICE_STARTER_ANNUAL=price_...
VITE_STRIPE_PRICE_PRO_MONTHLY=price_...
VITE_STRIPE_PRICE_PRO_ANNUAL=price_...
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=price_...
VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL=price_...
VITE_STRIPE_PRICE_AUTOPILOT_ANNUAL=price_...
```

#### Optional Variables (Analytics & Monitoring)

```bash
# Sentry (Error Tracking)
VITE_SENTRY_DSN=https://your_key@o123456.ingest.sentry.io/789

# Live Chat (Boosts conversion 20-30%)
VITE_LIVECHAT_ENABLED=true
VITE_LIVECHAT_PROVIDER=intercom
VITE_LIVECHAT_APP_ID=your_app_id

# Contact Forms
VITE_FORMSPREE_URL=https://formspree.io/f/your_form_id
VITE_SUPPORT_EMAIL=support@on1on.live
VITE_SUPPORT_PHONE=+1-555-0100
```

### 1.3 Custom Domain Setup

1. In Netlify → Domain settings → Add custom domain
2. Add: `on1on.live` and `www.on1on.live`
3. Configure DNS (at your domain registrar):

```
Type    Name    Value
A       @       75.2.60.5
CNAME   www     your-site.netlify.app
```

4. Enable HTTPS (automatic with Let's Encrypt)
5. Force HTTPS redirect (already configured in netlify.toml)

---

## Step 2: Supabase Configuration

### 2.1 Get Supabase Credentials

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to Settings → API
4. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon/public key** → `VITE_SUPABASE_ANON_KEY`

### 2.2 Configure Supabase Secrets (Server-Side)

AI API keys MUST be server-side only:

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Set server-side secrets (NEVER add these to Netlify!)
supabase secrets set OPENAI_API_KEY=sk-proj-...
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
supabase secrets set TAVILY_API_KEY=tvly-...
supabase secrets set STRIPE_SECRET_KEY=sk_live_...
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
supabase secrets set RESEND_API_KEY=re_...
```

### 2.3 Configure Authentication

1. Go to Authentication → Providers
2. Enable **Email** provider
3. Configure email templates:
   - **Confirm signup:** Disabled for beta (instant access)
   - **Reset password:** Use custom template
   - **Invite user:** Use custom template

4. Set up OAuth (optional):
   - Google OAuth (recommended for enterprise)
   - Configure callback URLs: `https://on1on.live/auth/callback`

### 2.4 Configure Storage

1. Go to Storage → Policies
2. Verify RLS policies for `images` bucket
3. Set up CDN (already configured)

### 2.5 Deploy Edge Functions

All edge functions are in `supabase/functions/`:

```bash
# Deploy all functions
supabase functions deploy ai-revenue-analysis
supabase functions deploy ai-unified-service
supabase functions deploy calendly-webhook
supabase functions deploy chat-inquiry
supabase functions deploy create-checkout
supabase functions deploy customer-portal
supabase functions deploy demo-inquiry
supabase functions deploy food-truck-violation-scan
supabase functions deploy stripe-webhook
supabase functions deploy twilio-sms-service
```

---

## Step 3: Stripe Configuration

### 3.1 Create Products & Pricing

1. Go to [https://dashboard.stripe.com/products](https://dashboard.stripe.com/products)
2. Create products:

#### Starter Plan
- **Name:** Starter
- **Monthly:** $197/month → Copy price ID
- **Annual:** $1,997/year → Copy price ID

#### Pro Plan
- **Name:** Pro
- **Monthly:** $497/month → Copy price ID
- **Annual:** $4,997/year → Copy price ID

#### Enterprise Plan
- **Name:** Enterprise
- **Monthly:** $997/month → Copy price ID
- **Annual:** $9,997/year → Copy price ID

#### Autopilot Add-On
- **Name:** Autopilot
- **Annual:** $1,997/year → Copy price ID

3. Add all price IDs to Netlify environment variables

### 3.2 Configure Webhooks

1. Go to Developers → Webhooks
2. Add endpoint: `https://your-project.supabase.co/functions/v1/stripe-webhook`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`

4. Copy webhook signing secret → Add to Supabase secrets:
```bash
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
```

### 3.3 Update Database with Stripe Price IDs

```sql
-- Update pricing_tiers table with actual Stripe price IDs
UPDATE pricing_tiers SET
  stripe_price_id = 'price_your_starter_monthly_id'
WHERE name = 'Starter' AND billing_period = 'monthly';

UPDATE pricing_tiers SET
  stripe_price_id = 'price_your_starter_annual_id'
WHERE name = 'Starter' AND billing_period = 'annual';

-- Repeat for Pro, Enterprise, and Autopilot...
```

---

## Step 4: Monitoring & Analytics Setup

### 4.1 Sentry (Error Tracking)

1. Create account at [https://sentry.io](https://sentry.io)
2. Create new project → React
3. Copy DSN
4. Add to Netlify: `VITE_SENTRY_DSN=https://...`
5. Already integrated in `src/main.tsx`

### 4.2 Analytics (Choose One)

#### Option A: Google Analytics 4
```html
<!-- Add to index.html <head> -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

#### Option B: Plausible (Privacy-friendly)
```html
<!-- Add to index.html <head> -->
<script defer data-domain="on1on.live" src="https://plausible.io/js/script.js"></script>
```

### 4.3 Live Chat Setup

#### Recommended: Intercom

1. Sign up at [https://www.intercom.com](https://www.intercom.com)
2. Get App ID
3. Add to Netlify:
```bash
VITE_LIVECHAT_ENABLED=true
VITE_LIVECHAT_PROVIDER=intercom
VITE_LIVECHAT_APP_ID=your_app_id
```

Already integrated in `src/components/LiveChat.tsx`

### 4.4 Uptime Monitoring

#### Option A: Better Uptime (Free)
1. Sign up at [https://betteruptime.com](https://betteruptime.com)
2. Add monitor: `https://on1on.live`
3. Set check interval: 1 minute
4. Add status page: `status.on1on.live`

#### Option B: UptimeRobot (Free)
1. Sign up at [https://uptimerobot.com](https://uptimerobot.com)
2. Add HTTP monitor: `https://on1on.live`
3. Alert contacts: email/SMS

---

## Step 5: CI/CD Configuration

### 5.1 GitHub Actions (Already Configured)

Workflows in `.github/workflows/`:
- **ci-cd.yml** - Automated testing, building, security checks
- **route-validation.yml** - Route validation

### 5.2 Branch Protection Rules

1. Go to GitHub → Settings → Branches
2. Add rule for `main`:
   - Require pull request reviews
   - Require status checks to pass
   - Require branches to be up to date

### 5.3 Netlify Deploy Settings

1. Enable automatic deployments for `main` branch
2. Enable deploy previews for pull requests
3. Set up notifications (Slack/email)

---

## Step 6: Security Configuration

### 6.1 Security Headers (Already Configured)

In `netlify.toml`:
- CSP (Content Security Policy)
- X-Frame-Options
- X-XSS-Protection
- HSTS
- Referrer Policy

### 6.2 Rate Limiting

Already implemented in:
- `src/lib/rateLimit.ts` - Client-side rate limiting
- Edge functions have built-in rate limiting

### 6.3 Database Security Checklist

- All tables have RLS enabled
- Policies verify `auth.uid()`
- No `USING (true)` policies
- Foreign keys indexed
- Sensitive data encrypted

### 6.4 API Security

- All AI keys server-side only
- CORS properly configured
- Input validation on all endpoints
- SQL injection prevention (parameterized queries)

---

## Step 7: Post-Deployment Verification

### 7.1 Core Functionality Tests

- [ ] Homepage loads correctly
- [ ] User signup works
- [ ] User login works
- [ ] Password reset works
- [ ] Revenue scan functions
- [ ] Stripe checkout works
- [ ] Subscription management works
- [ ] AI analysis generates reports
- [ ] Email notifications send
- [ ] SMS notifications work (if configured)

### 7.2 Performance Tests

```bash
# Run Lighthouse audit
npm run test:e2e:performance

# Check Core Web Vitals
- LCP < 2.5s
- FID < 100ms
- CLS < 0.1
```

### 7.3 Security Tests

```bash
# Run security tests
npm run test:security

# Check for:
- No exposed API keys
- HTTPS enforced
- Security headers present
- No XSS vulnerabilities
```

### 7.4 Browser Compatibility

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Chrome
- [ ] Mobile Safari

---

## Step 8: Launch Checklist

### Pre-Launch

- [ ] All environment variables configured
- [ ] Domain pointing to Netlify
- [ ] SSL certificate active
- [ ] Stripe live mode enabled
- [ ] Email templates reviewed
- [ ] Error tracking active
- [ ] Analytics installed
- [ ] Uptime monitoring configured
- [ ] Status page created
- [ ] Support email configured
- [ ] Legal pages reviewed (Terms, Privacy)

### Launch Day

- [ ] Deploy to production
- [ ] Verify all core features
- [ ] Test payment flow end-to-end
- [ ] Send test email
- [ ] Monitor error rates
- [ ] Check analytics tracking
- [ ] Verify uptime monitoring alerts
- [ ] Post launch announcement

### Post-Launch

- [ ] Monitor error rates (first 24h)
- [ ] Check performance metrics
- [ ] Review user feedback
- [ ] Monitor conversion rates
- [ ] Check payment success rate
- [ ] Review security logs
- [ ] Set up weekly reports

---

## Troubleshooting

### Build Fails on Netlify

```bash
# Check build logs for:
- Missing environment variables
- TypeScript errors
- Dependency issues

# Test locally:
npm run build
```

### Database Connection Issues

```bash
# Verify Supabase credentials
- Project URL is correct
- Anon key is correct
- RLS policies allow access
```

### Stripe Integration Issues

```bash
# Check:
- Webhook endpoint is correct
- Webhook secret is set in Supabase
- Price IDs match in database
- Stripe is in live mode (not test)
```

### Email Not Sending

```bash
# Check Supabase:
- SMTP configured in Supabase dashboard
- Email templates approved
- Rate limits not exceeded
```

---

## Support & Resources

### Documentation
- [Supabase Docs](https://supabase.com/docs)
- [Netlify Docs](https://docs.netlify.com)
- [Stripe Docs](https://stripe.com/docs)

### Support Channels
- GitHub Issues: https://github.com/KaiStats/ON1ON/issues
- Email: support@on1on.live

---

## Summary

Your production deployment includes:

1. **Hosting:** Netlify with custom domain
2. **Database:** Supabase with RLS security
3. **Payments:** Stripe with subscriptions
4. **Monitoring:** Sentry + Analytics + Uptime
5. **CI/CD:** GitHub Actions automated pipeline
6. **Security:** Headers, HTTPS, rate limiting, secure API keys

**Status:** Ready for Production Launch

**Last Updated:** January 4, 2026
