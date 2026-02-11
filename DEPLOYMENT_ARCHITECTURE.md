# 🏗️ Production Architecture Overview

**Visual guide to your deployment architecture**

---

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USERS                                    │
│                    (on1on.live)                                  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CLOUDFLARE CDN                              │
│                   (DNS + DDoS Protection)                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      NETLIFY (Edge)                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Static Assets (React SPA)                                │   │
│  │ - HTML, CSS, JS                                          │   │
│  │ - Images, Fonts                                          │   │
│  │ - Service Worker (PWA)                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────┬─────────────────┬─────────────────┬───────────────────────┘
      │                 │                 │
      ▼                 ▼                 ▼
┌──────────┐   ┌─────────────────┐   ┌──────────────┐
│ SUPABASE │   │     STRIPE      │   │   MONITORING │
└──────────┘   └─────────────────┘   └──────────────┘
```

---

## 🔄 Request Flow

### User Signs Up

```
User fills signup form
       │
       ▼
React validates (client-side)
       │
       ▼
Supabase Auth API
       │
       ├─> Creates user in auth.users
       ├─> Triggers create_user_profile()
       ├─> Creates row in user_profiles (RLS protected)
       └─> Sends confirmation email (if enabled)
       │
       ▼
User redirected to /dashboard
       │
       ▼
Sentry logs: User signup event
Plausible tracks: /signup → /dashboard
```

### User Subscribes

```
User clicks "Subscribe" on /pricing
       │
       ▼
React calls Stripe Checkout
       │
       ▼
Stripe hosts checkout page
       │
       ▼
User enters payment info (4242 4242 4242 4242)
       │
       ▼
Stripe processes payment
       │
       ├─> Creates customer
       ├─> Creates subscription
       └─> Sends webhook event
              │
              ▼
       Supabase Edge Function: stripe-webhook
              │
              ├─> Validates webhook signature
              ├─> Updates user_profiles.subscription_tier
              ├─> Updates user_profiles.subscription_status
              └─> Logs to subscriptions table
              │
              ▼
       User redirected to /success
              │
              ▼
       Dashboard updates with new tier
              │
              ▼
       Sentry logs: Subscription created
       Plausible tracks: /pricing → /success
```

### User Runs Revenue Scan

```
User uploads photo on /revenue-scan
       │
       ▼
React validates image (< 5MB, correct format)
       │
       ▼
Upload to Supabase Storage
       │
       ├─> Bucket: images
       ├─> RLS: User can only access own images
       └─> Returns public URL
       │
       ▼
Call Edge Function: ai-revenue-analysis
       │
       ├─> Receives image URL + business data
       ├─> Calls OpenAI GPT-4 Vision
       │   └─> Analyzes permit photo
       ├─> Calls Anthropic Claude
       │   └─> Generates recommendations
       ├─> Runs Vegas rules engine
       │   └─> Calculates revenue potential
       └─> Combines results with Ensemble AI
       │
       ▼
Save to revenue_scans table (RLS protected)
       │
       ▼
Return results to React
       │
       ▼
Display on /results page
       │
       ▼
Sentry logs: Scan completed (duration: Xms)
Plausible tracks: /revenue-scan → /results
```

---

## 🔐 Security Layers

### Layer 1: Network (Cloudflare)
```
┌─────────────────────────────────────┐
│ DDoS Protection                     │
│ Rate Limiting (10,000 req/min)      │
│ SSL/TLS Encryption                  │
│ WAF (Web Application Firewall)      │
└─────────────────────────────────────┘
```

### Layer 2: Application (Netlify)
```
┌─────────────────────────────────────┐
│ Static Site (No server-side code)   │
│ Content Security Policy              │
│ Security Headers (A+ rating)         │
│ HTTPS Redirect (force SSL)           │
└─────────────────────────────────────┘
```

### Layer 3: Database (Supabase)
```
┌─────────────────────────────────────┐
│ Row Level Security (RLS) on ALL     │
│ No direct table access              │
│ JWT-based authentication            │
│ Encrypted at rest + in transit      │
└─────────────────────────────────────┘
```

### Layer 4: APIs (Edge Functions)
```
┌─────────────────────────────────────┐
│ Server-side API keys (NEVER exposed)│
│ Request validation & sanitization   │
│ Rate limiting per user              │
│ Webhook signature verification      │
└─────────────────────────────────────┘
```

---

## 📡 Monitoring Stack

### Uptime Monitoring (Better Uptime)
```
Every 3 minutes:
  → Ping https://on1on.live
  → Measure response time
  → Check status code (expect 200)
  → If down: Alert via email/SMS
  → Log to status page
```

### Error Tracking (Sentry)
```
On every page load:
  → Initialize Sentry SDK
  → Capture JavaScript errors
  → Track performance metrics
  → Log user actions (breadcrumbs)
  → Send to Sentry cloud

On error:
  → Capture stack trace
  → Include user context
  → Add environment info
  → Group similar errors
  → Alert if critical
```

### Analytics (Plausible)
```
On page view:
  → Fire plausible() event
  → Track: URL, referrer, device
  → Respect Do Not Track
  → No cookies, no PII
  → Aggregate in dashboard

Events tracked:
  - Page views
  - Signup conversions
  - Payment completions
  - Scan submissions
```

---

## 🗄️ Database Structure

### Core Tables (with RLS)

```
auth.users (Supabase managed)
  ├─> id (uuid, pk)
  ├─> email
  ├─> encrypted_password
  └─> created_at

user_profiles (RLS: users.id = auth.uid())
  ├─> id (uuid, pk, fk → auth.users)
  ├─> full_name
  ├─> subscription_tier
  ├─> subscription_status
  └─> created_at

revenue_scans (RLS: user_id = auth.uid())
  ├─> id (uuid, pk)
  ├─> user_id (fk → user_profiles)
  ├─> business_name
  ├─> scan_results (jsonb)
  ├─> revenue_potential
  └─> created_at

subscriptions (RLS: user_id = auth.uid())
  ├─> id (uuid, pk)
  ├─> user_id (fk → user_profiles)
  ├─> stripe_subscription_id
  ├─> stripe_customer_id
  ├─> status
  ├─> current_period_end
  └─> created_at
```

### RLS Policy Example

```sql
-- Users can only see their own revenue scans
CREATE POLICY "Users can view own scans"
  ON revenue_scans FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Users can only insert their own scans
CREATE POLICY "Users can create own scans"
  ON revenue_scans FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());
```

---

## 🚀 Deployment Pipeline

### Continuous Deployment

```
Developer pushes to GitHub main branch
       │
       ▼
GitHub webhook triggers Netlify
       │
       ▼
Netlify build server:
  1. Clones repo
  2. npm install
  3. npm run build
  4. Injects environment variables
  5. Optimizes assets
  6. Deploys to CDN edge
       │
       ▼
Live in ~3 minutes
       │
       ▼
Monitoring activated:
  - Better Uptime checks site
  - Sentry starts tracking errors
  - Plausible records traffic
```

### Rollback Process

```
If deployment fails:
  1. Netlify keeps previous version live
  2. Build log shows error
  3. No downtime for users

Manual rollback:
  1. Go to Netlify Deploys
  2. Find last working deploy
  3. Click "Publish deploy"
  4. Live in 30 seconds
```

---

## 💰 Service Costs (Monthly)

### Free Tier (Testing)
```
Netlify:          $0 (100GB bandwidth)
Supabase:         $0 (500MB database, 1GB bandwidth)
Stripe:           $0 (2.9% + 30¢ per transaction)
Sentry:           $0 (5,000 errors/month)
Plausible:        $0 (30-day trial)
Better Uptime:    $0 (10 monitors)
TOTAL:            $0/month
```

### Production (Launch)
```
Netlify:          $19 (Pro plan for custom domain)
Supabase:         $25 (Pro plan for production)
Stripe:           2.9% + 30¢ per transaction
Sentry:           $26 (Team plan)
Plausible:        $19 (10k pageviews)
Better Uptime:    $0 (still free)
TOTAL:            ~$89/month + payment fees
```

### Scale (High Volume)
```
Netlify:          $99 (1TB bandwidth)
Supabase:         $599 (Enterprise SLA)
Stripe:           2.7% + 30¢ (negotiated rate)
Sentry:           $80 (100k errors/month)
Plausible:        $29 (100k pageviews)
Better Uptime:    $18 (1-min checks)
TOTAL:            ~$825/month + payment fees
```

---

## 🎯 Performance Targets

### Load Times
- Homepage: < 2 seconds
- Dashboard: < 3 seconds
- AI Scan: < 10 seconds
- Payment: < 2 seconds

### Availability
- Uptime: 99.9% (< 43 min downtime/month)
- Response time: < 500ms
- Error rate: < 0.1%

### Scale Capacity
- Concurrent users: 1,000+
- Daily scans: 10,000+
- Database size: 100GB+
- Bandwidth: 1TB/month

---

## 🔄 Backup & Recovery

### Automated Backups (Supabase)
```
Daily:     Full database backup (retained 7 days)
Weekly:    Full backup (retained 4 weeks)
Monthly:   Full backup (retained 12 months)

Point-in-Time Recovery: Available (up to 7 days back)
```

### Manual Backup
```bash
# Export database
supabase db dump > backup-$(date +%Y%m%d).sql

# Export storage
supabase storage download --bucket images --path ./backup/
```

### Disaster Recovery
```
1. Provision new Supabase project
2. Restore from latest backup
3. Update Netlify environment variables
4. Redeploy application
5. Update Stripe webhooks
6. Verify all systems operational

RTO (Recovery Time Objective): < 1 hour
RPO (Recovery Point Objective): < 24 hours
```

---

## 🎉 You're Ready!

This architecture is:
- ✅ Production-ready
- ✅ Scalable to 10,000+ users
- ✅ Secure (A+ security rating)
- ✅ Monitored 24/7
- ✅ Auto-scaling
- ✅ Cost-optimized

**Next step:** Follow DEPLOY_NOW_GUIDE.md to go live! 🚀
