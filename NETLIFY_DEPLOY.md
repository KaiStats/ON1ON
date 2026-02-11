# Netlify Deployment - Quick Guide

Your repository is now clean and ready for deployment! All secrets have been removed from the codebase.

## What Was Fixed

✅ Removed all documentation files containing real API keys
✅ Removed `.env` file from repository (it's in `.gitignore`)
✅ Removed binary archives that might contain secrets
✅ Created clean `.env.example` and `.env.template` with placeholder values only
✅ **Removed VITE_ prefix from all AI API keys** (critical security fix)
✅ Disabled client-side API integrations - all AI calls go through edge functions
✅ Verified build passes without secrets in source code or build output
✅ Added comprehensive security architecture documentation

## Key Security Improvement

**Before:** AI API keys with `VITE_` prefix were being bundled into client JavaScript
**After:** All AI API keys are server-side only in Supabase Edge Functions

See `SECURITY_ARCHITECTURE.md` for details on the new secure architecture.

## Deploy to Netlify Now

### Step 1: Connect to Netlify

1. Go to https://app.netlify.com
2. Click "Add new site" → "Import an existing project"
3. Select "GitHub" as your Git provider
4. Authorize Netlify to access your GitHub account
5. Select the repository: `KaiStats/ON1ON-LIVE`

### Step 2: Configure Build Settings

Netlify should auto-detect these settings:
- **Base directory**: (leave empty)
- **Build command**: `npm run build`
- **Publish directory**: `dist`

### Step 3: Add Environment Variables

In Netlify UI (Site settings → Build & deploy → Environment variables), add these **required** variables:

```bash
# Supabase (Required)
VITE_SUPABASE_URL=your_supabase_project_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# Stripe (Required)
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key_here
VITE_STRIPE_PRICE_STARTER_MONTHLY=price_id_here
VITE_STRIPE_PRICE_STARTER_ANNUAL=price_id_here
VITE_STRIPE_PRICE_PRO_MONTHLY=price_id_here
VITE_STRIPE_PRICE_PRO_ANNUAL=price_id_here
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=price_id_here
VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL=price_id_here

# App Config (Required)
VITE_APP_URL=https://your-site.netlify.app
VITE_APP_DOMAIN=your-site.netlify.app
VITE_CALENDLY_URL=https://calendly.com/your-username/event-type
```

**IMPORTANT:** Do NOT add AI API keys to Netlify environment variables!

AI API keys should ONLY be in Supabase Edge Functions secrets:
```bash
# Add these via Supabase CLI (NOT Netlify)
supabase secrets set OPENAI_API_KEY=your_openai_key
supabase secrets set ANTHROPIC_API_KEY=your_anthropic_key
supabase secrets set TAVILY_API_KEY=your_tavily_key
supabase secrets set RESEND_API_KEY=your_resend_key
```

This keeps them secure and server-side only. See `SECURITY_ARCHITECTURE.md`.

### Step 4: Deploy

Click "Deploy site" - Netlify will:
1. Pull your code from GitHub
2. Run `npm install`
3. Run `npm run build`
4. Deploy the `dist` folder to their CDN

Build time: ~1-2 minutes

### Step 5: Update App URLs

Once deployed, update these environment variables in Netlify with your actual site URL:
- `VITE_APP_URL=https://your-actual-site.netlify.app`
- `VITE_APP_DOMAIN=your-actual-site.netlify.app`

Then trigger a redeploy: Site settings → Build & deploy → Trigger deploy

## Custom Domain (Optional)

To use `on1on.live`:
1. Go to Site settings → Domain management
2. Click "Add custom domain"
3. Enter `on1on.live`
4. Follow DNS configuration instructions
5. Netlify will auto-provision SSL certificate

## Post-Deployment Checklist

- [ ] Site is live and accessible
- [ ] All environment variables are set in Netlify
- [ ] Login/signup works
- [ ] Supabase connection works
- [ ] Stripe payment flow works (test mode)
- [ ] Custom domain configured (if applicable)
- [ ] SSL certificate active

## Troubleshooting

### Build Fails with "Secrets Detected"

This should NOT happen now since we've cleaned all secrets. If it does:
1. Check that no `.env` file was accidentally committed
2. Verify all markdown files contain only placeholder values
3. Check git history doesn't contain secrets (if it does, you may need to force push again)

### Build Succeeds but Site Shows Errors

1. Check browser console for errors
2. Verify all required environment variables are set in Netlify
3. Check that Supabase URL and anon key are correct
4. Verify Stripe publishable key is correct

### Supabase Connection Fails

1. Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Netlify
2. Check Supabase project is not paused
3. Verify RLS policies allow the operations you're testing

## Security Notes

✅ **What's Safe in the Repository:**
- `.env.example` with placeholder values
- `.env.template` with placeholder values
- Supabase anon key in Netlify environment (it's designed for client-side use)

❌ **What Should NEVER Be Committed:**
- `.env` file with real values
- Any API keys or secrets
- Service role keys
- Stripe secret keys (only publishable keys in Netlify env)

## Next Steps

After successful deployment:
1. Configure Supabase Edge Functions
2. Set up Stripe webhook endpoint
3. Test all features in production
4. Set up monitoring/analytics
5. Configure custom domain SSL

## Support

Repository: https://github.com/KaiStats/ON1ON-LIVE
Build Status: ✅ Passing (0 errors, 674KB main bundle)
