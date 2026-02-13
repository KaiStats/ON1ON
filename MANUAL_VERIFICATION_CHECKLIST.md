# Manual Verification Checklist

Print this out and check off each item as you verify it.

---

## 📍 GITHUB SECRETS VERIFICATION

**URL:** https://github.com/KaiStats/ON1ON/settings/secrets/actions

**What you'll see:** A list of secret names (values are hidden for security)

### Required Secrets (14 total):

```
□ VITE_SUPABASE_URL
□ VITE_SUPABASE_ANON_KEY
□ VITE_STRIPE_PUBLISHABLE_KEY
□ VITE_STRIPE_PRICE_STARTER_MONTHLY
□ VITE_STRIPE_PRICE_STARTER_ANNUAL
□ VITE_STRIPE_PRICE_PRO_MONTHLY
□ VITE_STRIPE_PRICE_PRO_ANNUAL
□ VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY
□ VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL
□ VITE_APP_DOMAIN
□ VITE_APP_URL
□ VITE_APP_VERSION
□ VITE_CALENDLY_URL
□ VITE_SENTRY_DSN
```

**Status:** ____ / 14 secrets configured

---

## 🔐 SUPABASE SECRETS VERIFICATION

**URL:** https://app.supabase.com/project/qtvidboiibsercysvdhq/settings/functions

**Navigate to:** Edge Functions → Secrets

### Required Secrets (5 minimum):

```
□ ANTHROPIC_API_KEY
□ OPENAI_API_KEY
□ TAVILY_API_KEY
□ STRIPE_SECRET_KEY
□ STRIPE_WEBHOOK_SECRET
```

### Optional Secrets:

```
□ TWILIO_ACCOUNT_SID
□ TWILIO_AUTH_TOKEN
□ TWILIO_PHONE_NUMBER
□ RESEND_API_KEY
```

**Status:** ____ / 5 required secrets configured

---

## 🌐 NETLIFY VERIFICATION

**Option A: Check Netlify Dashboard**
**URL:** https://app.netlify.com/sites/[your-site]/settings/deploys

Click "Environment variables" and verify all VITE_ variables are listed.

**Option B: Check Deployed Site**
After deployment, visit: **https://on1on.live/env-check**

**Expected Result:**
- All required variables show ✅ GREEN
- No variables show ❌ RED (missing)

```
□ Env check page shows all variables as SET
□ No red (missing) variables
□ No console errors about missing keys
```

---

## 🎯 STRIPE DASHBOARD VERIFICATION

**Get Price IDs:** https://dashboard.stripe.com/products

### For Each Product Tier:

**Starter Tier:**
```
Monthly Price ID: price_________________
Annual Price ID:  price_________________
```

**Pro Tier:**
```
Monthly Price ID: price_________________
Annual Price ID:  price_________________
```

**Enterprise Tier:**
```
Monthly Price ID: price_________________
Annual Price ID:  price_________________
```

**Copy these Price IDs and add them to:**
1. Local .env file (for testing)
2. GitHub Secrets (for deployment)

---

## 🧪 FUNCTIONAL TESTING

After all secrets are configured:

### Test 1: Build Works
```bash
□ npm run build
□ Build completes without errors
□ No warnings about missing env variables
```

### Test 2: Deployment Works
```bash
□ git push origin main
□ GitHub Actions build succeeds
□ Netlify deployment succeeds
□ Site is accessible at https://on1on.live
```

### Test 3: Environment Check Page
```
□ Visit https://on1on.live/env-check
□ All required variables show GREEN
□ Page loads without errors
```

### Test 4: Stripe Integration
```
□ Visit https://on1on.live/pricing
□ Click "Subscribe" on any tier
□ Stripe checkout opens successfully
□ No errors in browser console
```

### Test 5: AI Features
```
□ Log in to dashboard
□ Start a revenue scan
□ AI analysis completes successfully
□ Results are displayed
```

### Test 6: Edge Functions
```
□ Open browser console
□ Perform any action that calls edge functions
□ No 500 errors
□ No "missing API key" errors
```

---

## 🚨 TROUBLESHOOTING

### If GitHub Build Fails:
1. Check GitHub Actions logs
2. Look for "undefined" or "missing" variable errors
3. Verify secret names match exactly (case-sensitive)
4. Verify no typos in secret names

### If Stripe Doesn't Work:
1. Verify VITE_STRIPE_PUBLISHABLE_KEY in GitHub
2. Verify STRIPE_SECRET_KEY in Supabase
3. Verify all 6 price IDs are correct
4. Check Stripe Dashboard for test mode vs live mode

### If AI Features Don't Work:
1. Verify all 3 AI keys in Supabase
2. Check Supabase Edge Function logs
3. Verify API keys are valid and have credits
4. Test individual edge functions

### If Env Check Shows Red:
1. Variable is not in GitHub Secrets
2. Netlify hasn't rebuilt after adding secret
3. Secret name has a typo
4. Need to trigger a new deployment

---

## ✅ COMPLETION CHECKLIST

```
□ All 14 GitHub secrets added
□ All 5 Supabase secrets added
□ Local build succeeds
□ GitHub Actions build succeeds
□ Netlify deployment succeeds
□ /env-check page all green
□ Stripe checkout works
□ AI revenue scan works
□ No console errors
□ All features functional
```

**Date Verified:** ________________

**Verified By:** ________________

**Notes:**
_________________________________
_________________________________
_________________________________

---

## 📞 SUPPORT

If you encounter issues:
1. Check `CHECK_SECRETS_STATUS.md` for detailed troubleshooting
2. Check `GITHUB_SECRETS_CHECKLIST.md` for setup instructions
3. Run `./verify-github-secrets.sh` for local verification
4. Check browser console for specific error messages
5. Check Supabase Edge Function logs for server errors

---

**Last Updated:** 2026-01-03
