# Netlify Environment Variables Setup

Your site is showing a blank screen because environment variables are not configured in Netlify.

## Required Steps

1. **Go to Netlify Dashboard**
   - Visit: https://app.netlify.com/sites/YOUR_SITE_NAME/configuration/env
   - Or navigate: Site Settings → Environment Variables

2. **Add These Required Variables**

### Critical (Required for app to load):
```
VITE_SUPABASE_URL = https://qtvidboiibsercysvdhq.supabase.co
VITE_SUPABASE_ANON_KEY = [Your Supabase anon key]
```

### Important (For full functionality):
```
VITE_APP_DOMAIN = on1on.live
VITE_APP_URL = https://on1on.live
VITE_APP_VERSION = 1.0.0
VITE_CALENDLY_URL = https://calendly.com/on1on/new-meeting

VITE_STRIPE_PUBLISHABLE_KEY = [Your Stripe publishable key]
VITE_STRIPE_PRICE_STARTER_MONTHLY = [Price ID]
VITE_STRIPE_PRICE_STARTER_ANNUAL = [Price ID]
VITE_STRIPE_PRICE_PRO_MONTHLY = [Price ID]
VITE_STRIPE_PRICE_PRO_ANNUAL = [Price ID]
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY = [Price ID]
VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL = [Price ID]
```

### Optional (Nice to have):
```
VITE_SENTRY_DSN = [Your Sentry DSN]
VITE_LIVECHAT_APP_ID = [Your LiveChat ID]
VITE_LIVECHAT_ENABLED = true
VITE_LIVECHAT_PROVIDER = intercom
```

3. **After Adding Variables**
   - Click "Save"
   - Netlify will automatically trigger a new deployment
   - Wait 2-3 minutes for the build to complete
   - Your site will now load properly

## Quick Fix

The minimum to get your site working is just these 2 variables:
1. `VITE_SUPABASE_URL`
2. `VITE_SUPABASE_ANON_KEY`

You can find these in your Supabase project settings:
- Dashboard → Project Settings → API
- The URL is listed as "Project URL"
- The anon key is listed as "anon public"
