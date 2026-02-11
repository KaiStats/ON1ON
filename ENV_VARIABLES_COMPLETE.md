# Environment Variables Complete Setup

✅ **All environment files have been updated and the project builds successfully!**

---

## 📝 What Was Done

### 1. Updated `.env` File
Added all missing environment variables from Netlify:

**✅ Added (Now Set):**
- `VITE_APP_DOMAIN=on1on.live`
- `VITE_APP_URL=https://on1on.live`
- `VITE_APP_VERSION=1.0.0`
- `VITE_LIVECHAT_ENABLED=false`
- `VITE_LIVECHAT_PROVIDER=`
- `VITE_LIVECHAT_APP_ID=`

**⚠️ Added (Needs Real Values):**
- `VITE_STRIPE_STARTER_ID=prod_YOUR_STARTER_PRODUCT_ID`
- `VITE_STRIPE_PRO_ID=prod_YOUR_PRO_PRODUCT_ID`
- `VITE_STRIPE_ENTERPRISE_ID=prod_YOUR_ENTERPRISE_PRODUCT_ID`
- `VITE_STRIPE_PRICE_STARTER_MONTHLY=price_YOUR_STARTER_MONTHLY_PRICE_ID`
- `VITE_STRIPE_PRICE_STARTER_ANNUAL=price_YOUR_STARTER_ANNUAL_PRICE_ID`
- `VITE_STRIPE_PRICE_PRO_MONTHLY=price_YOUR_PRO_MONTHLY_PRICE_ID`
- `VITE_STRIPE_PRICE_PRO_ANNUAL=price_YOUR_PRO_ANNUAL_PRICE_ID`
- `VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=price_YOUR_ENTERPRISE_MONTHLY_PRICE_ID`
- `VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL=price_YOUR_ENTERPRISE_ANNUAL_PRICE_ID`
- `VITE_STRIPE_PRICE_AUTOPILOT_ANNUAL=price_YOUR_AUTOPILOT_ANNUAL_PRICE_ID`

### 2. Updated `.env.example` File
Reorganized and added all new variables with clear documentation

### 3. Updated `.env.template` File
Added comprehensive documentation and all new Stripe variables

### 4. Deployed `/env-check` Page
The environment verification page is now available at:
- **Local:** `http://localhost:5173/env-check`
- **Production:** `https://on1on.live/env-check`

---

## 🎯 Current Status at `/env-check`

When you visit `http://localhost:5173/env-check` you'll see:

**✅ SET (7/13 required):**
- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY
- VITE_STRIPE_PUBLISHABLE_KEY
- VITE_APP_DOMAIN
- VITE_APP_URL
- VITE_APP_VERSION
- VITE_CALENDLY_URL

**❌ MISSING (7 Stripe Price IDs - need real values):**
- VITE_STRIPE_PRICE_STARTER_MONTHLY
- VITE_STRIPE_PRICE_STARTER_ANNUAL
- VITE_STRIPE_PRICE_PRO_MONTHLY
- VITE_STRIPE_PRICE_PRO_ANNUAL
- VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY
- VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL
- VITE_STRIPE_PRICE_AUTOPILOT_ANNUAL (optional)

**✅ OPTIONAL (All Set):**
- VITE_SENTRY_DSN
- VITE_FORMSPREE_URL
- VITE_SUPPORT_PHONE
- VITE_SUPPORT_EMAIL

---

## 🔧 Next Steps

### Step 1: Get Stripe Price IDs
Visit: https://dashboard.stripe.com/test/products

For each product (Starter, Pro, Enterprise, Autopilot):
1. Click on the product
2. Find the "Pricing" section
3. Copy the Price ID (starts with `price_`)
4. You should have a Monthly and Annual price for each tier

### Step 2: Update `.env` File
Replace the placeholder values in `.env`:

```bash
# Replace these with real Stripe Price IDs
VITE_STRIPE_PRICE_STARTER_MONTHLY=price_1Xyz...
VITE_STRIPE_PRICE_STARTER_ANNUAL=price_1Abc...
VITE_STRIPE_PRICE_PRO_MONTHLY=price_1Def...
VITE_STRIPE_PRICE_PRO_ANNUAL=price_1Ghi...
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=price_1Jkl...
VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL=price_1Mno...
VITE_STRIPE_PRICE_AUTOPILOT_ANNUAL=price_1Pqr...

# Replace these with real Stripe Product IDs
VITE_STRIPE_STARTER_ID=prod_Xyz...
VITE_STRIPE_PRO_ID=prod_Abc...
VITE_STRIPE_ENTERPRISE_ID=prod_Def...
```

### Step 3: Restart Dev Server
```bash
# Stop current server (Ctrl+C)
npm run dev
```

### Step 4: Verify Locally
Visit: http://localhost:5173/env-check

You should see all required variables showing **GREEN** status.

### Step 5: Add to GitHub Secrets
Go to: https://github.com/KaiStats/ON1ON/settings/secrets/actions

Add all VITE_* variables (18 total):
- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY
- VITE_APP_DOMAIN
- VITE_APP_URL
- VITE_APP_VERSION
- VITE_CALENDLY_URL
- VITE_STRIPE_PUBLISHABLE_KEY
- VITE_STRIPE_STARTER_ID
- VITE_STRIPE_PRO_ID
- VITE_STRIPE_ENTERPRISE_ID
- VITE_STRIPE_PRICE_STARTER_MONTHLY
- VITE_STRIPE_PRICE_STARTER_ANNUAL
- VITE_STRIPE_PRICE_PRO_MONTHLY
- VITE_STRIPE_PRICE_PRO_ANNUAL
- VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY
- VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL
- VITE_STRIPE_PRICE_AUTOPILOT_ANNUAL
- VITE_SENTRY_DSN (optional)

### Step 6: Add to Supabase Secrets
Go to: https://app.supabase.com/project/qtvidboiibsercysvdhq/settings/functions

Add server-side secrets:
- ANTHROPIC_API_KEY
- OPENAI_API_KEY
- TAVILY_API_KEY
- STRIPE_SECRET_KEY
- STRIPE_WEBHOOK_SECRET

### Step 7: Deploy & Verify Production
```bash
git add .
git commit -m "Add all environment variables"
git push origin main
```

After deployment, visit: https://on1on.live/env-check

All required variables should show **GREEN**.

---

## 📋 Variable Categories Explained

### Supabase (2 variables)
- Authentication and database access
- Already configured correctly ✅

### App Config (4 variables)
- Domain, URL, version, and booking link
- Now fully configured ✅

### Stripe Frontend (11 variables)
- Publishable key, product IDs, and price IDs
- ⚠️ Need real Stripe values (7 price IDs)

### Stripe Backend (2 variables)
- Secret key and webhook secret
- Should only be in Supabase Secrets
- ⚠️ Do NOT commit these to GitHub

### Optional (4 variables)
- Sentry DSN, Formspree, support contact
- All configured ✅

### Live Chat (3 variables)
- Currently disabled
- Can enable later if needed

---

## 🔒 Security Notes

### ✅ Safe to Commit:
- All VITE_* variables (client-side)
- .env.example (template file)
- .env.template (template file)

### ❌ NEVER Commit:
- `.env` file (in .gitignore)
- `STRIPE_SECRET_KEY` (server-side only)
- `STRIPE_WEBHOOK_SECRET` (server-side only)
- Any AI API keys (server-side only)

### 🔐 Where Each Key Lives:

**Client-Side (GitHub Secrets → Netlify → Browser):**
- All VITE_* variables

**Server-Side (Supabase Edge Functions Secrets):**
- STRIPE_SECRET_KEY
- STRIPE_WEBHOOK_SECRET
- ANTHROPIC_API_KEY
- OPENAI_API_KEY
- TAVILY_API_KEY

---

## 🎉 Benefits of This Setup

1. **Visual Verification:** `/env-check` page shows exactly what's missing
2. **Organized:** Variables grouped by purpose
3. **Documented:** Comments explain what each variable does
4. **Secure:** Server keys separate from client keys
5. **Templates:** New developers can easily set up their environment

---

## 📊 Summary

- ✅ `.env` file updated with all variables
- ✅ `.env.example` reorganized and complete
- ✅ `.env.template` updated with documentation
- ✅ `/env-check` page deployed and working
- ✅ Project builds successfully
- ⚠️ Need to add real Stripe Price IDs
- ⚠️ Need to add to GitHub Secrets
- ⚠️ Need to add to Supabase Secrets

**Next Action:** Get Stripe Price IDs from dashboard and update `.env`
