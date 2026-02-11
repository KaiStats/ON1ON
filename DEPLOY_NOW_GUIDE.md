# 🚀 Deploy ON1ON to Production - Step-by-Step Guide

**Time Required:** ~2 hours
**Difficulty:** Intermediate
**Outcome:** Fully deployed, monitored production application

---

## ✅ Pre-Deployment Checklist

Before you start, ensure you have:
- [ ] GitHub repository access (https://github.com/KaiStats/ON1ON)
- [ ] Netlify account (free tier is fine)
- [ ] Supabase project URL and keys
- [ ] Stripe account with API keys
- [ ] Domain ready: on1on.live

---

# STEP 1: Deploy to Netlify (30 minutes)

## 1.1 Initial Setup (5 min)

1. **Go to Netlify:** https://app.netlify.com
2. **Click "Add new site" → "Import an existing project"**
3. **Connect to GitHub:**
   - Authorize Netlify to access your GitHub
   - Select repository: `KaiStats/ON1ON`
4. **Configure build settings:**
   ```
   Build command: npm run build
   Publish directory: dist
   Node version: 18
   ```

## 1.2 Add Environment Variables (15 min)

Go to **Site settings → Environment variables** and add ALL of these:

### Core Supabase Variables
```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

### Stripe Variables
```bash
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...

# Beta Tier Prices
VITE_STRIPE_PRICE_FREE_MONTHLY=price_... # $0/month
VITE_STRIPE_PRICE_STARTER_MONTHLY=price_... # $49/month
VITE_STRIPE_PRICE_PROFESSIONAL_MONTHLY=price_... # $299/month
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=price_... # $999/month

# Annual Prices (optional but recommended)
VITE_STRIPE_PRICE_STARTER_ANNUAL=price_... # $490/year
VITE_STRIPE_PRICE_PROFESSIONAL_ANNUAL=price_... # $2990/year
VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL=price_... # $9990/year
```

### Application URLs
```bash
VITE_APP_URL=https://on1on.live
VITE_CALENDLY_URL=https://calendly.com/your-account/demo
```

**Get your Stripe Price IDs:**
```bash
# In Stripe Dashboard:
1. Go to Products → Select each product
2. Copy the Price ID (starts with price_)
3. Paste into Netlify environment variables
```

## 1.3 Deploy! (2 min)

1. Click **"Deploy site"**
2. Wait for build to complete (~3-5 minutes)
3. Note your temporary URL: `https://random-name-123.netlify.app`

## 1.4 Configure Custom Domain (8 min)

1. **In Netlify:** Go to **Domain management → Add custom domain**
2. Enter: `on1on.live`
3. **DNS Configuration:**
   - If domain is on Netlify DNS (recommended):
     - Netlify will auto-configure
   - If external DNS provider:
     - Add A record: `75.2.60.5`
     - Add CNAME: `www` → `random-name-123.netlify.app`
4. **Enable HTTPS:** Netlify auto-provisions SSL (takes 1-2 min)
5. **Set as primary domain**

✅ **Verification:** Visit https://on1on.live - should load (may show errors, that's OK for now)

---

# STEP 2: Configure Supabase Secrets (10 min)

These are SERVER-SIDE secrets that must be added to Supabase, NOT Netlify.

## 2.1 Add Secrets to Supabase

1. **Go to Supabase Dashboard:** https://app.supabase.com
2. **Select your project**
3. **Go to:** Project Settings → Edge Functions → Secrets
4. **Add these secrets:**

```bash
OPENAI_API_KEY=sk-proj-...
ANTHROPIC_API_KEY=sk-ant-...
TAVILY_API_KEY=tvly-...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_... (we'll generate this next)
```

## 2.2 Configure Stripe Webhooks

1. **Go to Stripe Dashboard:** https://dashboard.stripe.com/webhooks
2. **Click "Add endpoint"**
3. **Endpoint URL:**
   ```
   https://your-project.supabase.co/functions/v1/stripe-webhook
   ```
4. **Select events to listen for:**
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `checkout.session.completed`
5. **Click "Add endpoint"**
6. **Copy the Signing Secret** (starts with `whsec_`)
7. **Add to Supabase secrets:**
   ```bash
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

## 2.3 Update Supabase Auth URLs

1. **In Supabase Dashboard:** Authentication → URL Configuration
2. **Site URL:** `https://on1on.live`
3. **Redirect URLs:** Add these:
   ```
   https://on1on.live/dashboard
   https://on1on.live/login
   https://on1on.live/signup
   https://on1on.live/reset-password
   ```

✅ **Verification:** Auth should now work correctly with your domain

---

# STEP 3: Add Sentry Error Tracking (5 min)

## 3.1 Create Sentry Account

1. **Go to:** https://sentry.io/signup/
2. **Create account** (free tier: 5,000 errors/month)
3. **Create new project:**
   - Platform: React
   - Name: on1on-live

## 3.2 Get DSN

1. **Go to:** Project Settings → Client Keys (DSN)
2. **Copy the DSN** (looks like: `https://abc123@o123.ingest.sentry.io/456`)

## 3.3 Add to Netlify

1. **Back in Netlify:** Site settings → Environment variables
2. **Add:**
   ```bash
   VITE_SENTRY_DSN=https://abc123@o123.ingest.sentry.io/456
   VITE_SENTRY_ENVIRONMENT=production
   ```
3. **Redeploy site:** Deploys → Trigger deploy → Deploy site

## 3.4 Verify Sentry is Working

1. **In Sentry Dashboard:** Issues
2. **Visit your site** and navigate around
3. **Check Sentry** - you should see session data within 1-2 minutes

✅ **Verification:** Sentry dashboard shows active sessions

---

# STEP 4: Add Plausible Analytics (5 min)

## 4.1 Create Plausible Account

1. **Go to:** https://plausible.io/register
2. **Choose plan:**
   - Free trial: 30 days
   - Paid: $9/month for 10k pageviews
3. **Add website:** on1on.live

## 4.2 Get Script Snippet

1. **In Plausible:** Website Settings → on1on.live
2. **Copy the data-domain value:** `on1on.live`

## 4.3 Add to Application

**Update:** `/index.html`

Add this inside the `<head>` section:

```html
<!-- Plausible Analytics -->
<script defer data-domain="on1on.live" src="https://plausible.io/js/script.js"></script>
```

## 4.4 Deploy Changes

```bash
git add index.html
git commit -m "Add Plausible analytics"
git push origin main
```

Netlify will auto-deploy in ~3 minutes.

## 4.5 Verify Analytics

1. **Visit your site:** https://on1on.live
2. **In Plausible Dashboard:** Should see real-time visitor (you!)
3. **Check after 5 minutes** - data should appear

✅ **Verification:** Plausible shows your visit in real-time

---

# STEP 5: Add Better Uptime Monitoring (5 min)

## 5.1 Create Better Uptime Account

1. **Go to:** https://betteruptime.com/sign-up
2. **Free plan:** 10 monitors, 3-minute checks
3. **Create account**

## 5.2 Create Monitor

1. **Click "Create monitor"**
2. **Configuration:**
   ```
   Monitor type: HTTP(S)
   URL: https://on1on.live
   Check frequency: 3 minutes
   Name: ON1ON Production
   ```
3. **Create monitor**

## 5.3 Add Status Page (Optional but Recommended)

1. **Go to:** Status Pages → Create status page
2. **Configure:**
   ```
   Name: ON1ON Status
   Subdomain: on1on (becomes on1on.betteruptime.com)
   Add your monitor
   ```
3. **Publish**

## 5.4 Set Up Alerts

1. **Go to:** Team Settings → Escalation Policies
2. **Configure:**
   - Email alerts (immediate)
   - SMS alerts (after 5 min downtime) - optional
3. **Save**

✅ **Verification:** You should receive a test alert within minutes

---

# STEP 6: Run Verification Checklist (45 min)

## 6.1 Core Functionality (15 min)

**Test these critical paths:**

- [ ] **Homepage loads:** https://on1on.live
- [ ] **Signup flow:**
  - Go to /signup
  - Create test account
  - Check email confirmation (if enabled)
  - Should redirect to /dashboard
- [ ] **Login flow:**
  - Log out
  - Log back in with test account
  - Should see dashboard
- [ ] **Password reset:**
  - Go to /reset-password
  - Enter email
  - Check inbox for reset email
  - Complete reset flow
- [ ] **Dashboard loads:**
  - All components render
  - No console errors
  - Data loads correctly

## 6.2 Payment Integration (10 min)

- [ ] **Pricing page:** https://on1on.live/pricing
- [ ] **Click "Subscribe" on Starter plan**
- [ ] **Stripe Checkout loads**
- [ ] **Use test card:** 4242 4242 4242 4242
- [ ] **Complete checkout**
- [ ] **Check:**
  - Redirects to /success
  - Subscription appears in Dashboard
  - Email confirmation received
  - Check Stripe Dashboard - payment recorded

## 6.3 AI Features (5 min)

- [ ] **Revenue Scan:**
  - Navigate to /revenue-scan
  - Upload test photo
  - Submit scan
  - Results load within 10 seconds
- [ ] **AI Advisor:**
  - Navigate to /ai-advisor
  - Ask a test question
  - Response generates correctly

## 6.4 Monitoring Verification (5 min)

Check ALL monitoring tools are receiving data:

- [ ] **Sentry:**
  - Shows active sessions
  - No critical errors
  - Performance metrics visible
- [ ] **Plausible:**
  - Shows pageviews from your testing
  - Real-time dashboard updates
  - Top pages tracked
- [ ] **Better Uptime:**
  - Monitor status: UP
  - Response time graph populated
  - No downtime incidents

## 6.5 Security Checks (10 min)

- [ ] **HTTPS enforced:** http://on1on.live redirects to https
- [ ] **Security headers:** Check at https://securityheaders.com
- [ ] **No exposed secrets:**
  - View page source - no API keys visible
  - Check Network tab - no keys in requests
- [ ] **RLS working:**
  - Try accessing another user's data (should fail)
  - Check Supabase logs for RLS blocks
- [ ] **Rate limiting:**
  - Try rapid-fire requests
  - Should get rate limited

---

# 🎉 DEPLOYMENT COMPLETE!

## Your Production Stack

| Service | Status | URL |
|---------|--------|-----|
| Application | ✅ Live | https://on1on.live |
| Status Page | ✅ Live | https://on1on.betteruptime.com |
| Error Tracking | ✅ Active | https://sentry.io |
| Analytics | ✅ Active | https://plausible.io |
| Database | ✅ Live | https://app.supabase.com |
| Payments | ✅ Live | https://dashboard.stripe.com |

## Post-Launch Actions

### Immediate (Next 24 Hours)

1. **Monitor Sentry** for any production errors
2. **Watch Better Uptime** for downtime alerts
3. **Check Plausible** for initial traffic patterns
4. **Test from mobile device**
5. **Share with beta users**

### First Week

1. **Review error patterns** in Sentry
2. **Analyze user behavior** in Plausible
3. **Monitor response times** in Better Uptime
4. **Check Stripe webhook logs**
5. **Verify email deliverability**

### Ongoing

1. **Daily:** Check Better Uptime status
2. **Weekly:** Review Sentry error trends
3. **Monthly:** Analyze Plausible analytics
4. **Monthly:** Review Stripe revenue
5. **Quarterly:** Security audit

---

## 🆘 Troubleshooting

### Site Won't Load

```bash
1. Check Netlify deploy logs
2. Verify environment variables are set
3. Check DNS configuration
4. Clear browser cache
```

### Signup/Login Failing

```bash
1. Verify Supabase Auth URLs are correct
2. Check Supabase logs for errors
3. Verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
4. Check browser console for errors
```

### Payments Not Working

```bash
1. Verify Stripe webhook is receiving events
2. Check Stripe webhook signing secret
3. Verify price IDs in Netlify env vars
4. Check Supabase edge function logs
```

### AI Features Failing

```bash
1. Check Supabase secrets are set correctly
2. Verify OpenAI/Anthropic API keys are valid
3. Check edge function logs in Supabase
4. Verify rate limits not exceeded
```

### Monitoring Not Showing Data

```bash
Sentry: Wait 5 minutes, then trigger test error
Plausible: Wait 5 minutes, then refresh your visit
Better Uptime: Wait for next check cycle (3 min)
```

---

## 📞 Support Resources

- **Netlify Docs:** https://docs.netlify.com
- **Supabase Docs:** https://supabase.com/docs
- **Stripe Docs:** https://stripe.com/docs
- **Sentry Docs:** https://docs.sentry.io
- **Plausible Docs:** https://plausible.io/docs

---

## 🎯 Success Metrics

Your application is production-ready when ALL of these are true:

✅ Site loads in < 3 seconds
✅ Signup/login works flawlessly
✅ Payments process successfully
✅ AI features respond within 10 seconds
✅ Monitoring shows no critical errors
✅ Uptime is 99.9%+
✅ Security headers score A+
✅ Mobile experience is smooth

---

**You're now live! 🚀**

Next steps: Share with beta users and start collecting feedback!
