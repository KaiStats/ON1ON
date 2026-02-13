# URGENT: Netlify Environment Variables Not Configured

## The Problem

Getting error: **"Failed to send a request to the Edge Function"**

This means Supabase environment variables are **NOT set in Netlify**.

## Quick Diagnostic

**Visit this page on your live site right now:**
```
https://on1on.live/env-check
```

This will show you EXACTLY which variables are missing (with red X marks).

## How to Fix (5 Minutes)

### Step 1: Get Your Supabase Credentials

1. Go to https://supabase.com/dashboard
2. Select your project: `ijajktapcnnvlcmvbssu`
3. Click **Settings** → **API**
4. You'll see two important values:
   - **Project URL**: Copy this
   - **anon public key**: Copy this (starts with `eyJ`)

### Step 2: Add to Netlify

1. Go to https://app.netlify.com/
2. Select your ON1ON site
3. Click **Site configuration** (or **Site settings**)
4. Click **Environment variables** in the left sidebar
5. Click **Add a variable** or **Add environment variables**

Add these TWO variables:

**Variable 1:**
```
Key:   VITE_SUPABASE_URL
Value: https://ijajktapcnnvlcmvbssu.supabase.co
Scopes: [✓] Production  [✓] Deploy Previews  [✓] Branch deploys
```

**Variable 2:**
```
Key:   VITE_SUPABASE_ANON_KEY
Value: [Paste the eyJ... key you copied from Supabase]
Scopes: [✓] Production  [✓] Deploy Previews  [✓] Branch deploys
```

**IMPORTANT:**
- Both keys must start with `VITE_`
- Check all three scope boxes for each variable
- Values are case-sensitive - copy exactly

### Step 3: Redeploy

1. Go to **Deploys** tab in Netlify
2. Click **Trigger deploy**
3. Select **Clear cache and deploy site**
4. Wait 3-5 minutes for deployment

### Step 4: Verify

After deployment completes:
1. Go to https://on1on.live/env-check
2. All checks should be green ✓
3. Try revenue scan again - should work!

## Visual Guide

### Netlify Environment Variables Location

```
Netlify Dashboard
  └── [Your Site]
      └── Site configuration (top menu)
          └── Environment variables (left sidebar)
              └── Add a variable (button)
```

### What You're Looking For in Supabase

```
Supabase Dashboard
  └── [Your Project]
      └── Settings (gear icon)
          └── API
              ├── Project URL: https://ijajktapcnnvlcmvbssu.supabase.co
              └── Project API keys
                  └── anon public: eyJhbGc... [copy this]
```

## Common Mistakes to Avoid

❌ **DON'T:**
- Forget the `VITE_` prefix
- Add quotes around the values
- Use the service_role key (use anon key instead)
- Set only for Production (must set for all scopes)
- Skip the redeploy step

✓ **DO:**
- Copy values exactly as shown
- Include https:// in the URL
- Check all three scope boxes
- Trigger a clean deploy with cache clear
- Wait for deploy to finish before testing

## Still Not Working?

### Check #1: Visit Diagnostic Page
```
https://on1on.live/env-check
```
If you see red X marks, the variables aren't set correctly.

### Check #2: Browser Console
1. Open DevTools (F12)
2. Go to Console tab
3. Look for these messages:

**If missing:**
```
❌ Configuration error: Supabase URL not found
```

**If working:**
```
✅ Environment Validation: {isValid: true, ...}
```

### Check #3: Netlify Deploy Logs
1. Go to Deploys tab
2. Click latest deploy
3. Click "Deploy log"
4. Look for any environment variable errors

## Quick Test Locally

To verify it works with proper environment variables:

```bash
# 1. Create .env file
cp .env.template .env

# 2. Add your credentials
echo "VITE_SUPABASE_URL=https://ijajktapcnnvlcmvbssu.supabase.co" >> .env
echo "VITE_SUPABASE_ANON_KEY=eyJ[your-key-here]" >> .env

# 3. Run locally
npm run dev

# 4. Test at http://localhost:5173/revenue-scan
```

If it works locally but not production → environment variables definitely not in Netlify.

## Troubleshooting Checklist

- [ ] Visited https://on1on.live/env-check - saw what's missing
- [ ] Got credentials from Supabase dashboard
- [ ] Added VITE_SUPABASE_URL to Netlify
- [ ] Added VITE_SUPABASE_ANON_KEY to Netlify
- [ ] Checked all three scopes for both variables
- [ ] Clicked "Save" or "Add" for each variable
- [ ] Triggered new deploy with "Clear cache"
- [ ] Waited for deploy to complete (check deploy log)
- [ ] Cleared browser cache (Ctrl+Shift+Delete)
- [ ] Refreshed https://on1on.live/env-check
- [ ] All checks are green
- [ ] Tested revenue scan - works!

## Expected Timeline

- Adding variables: 2 minutes
- Netlify redeploy: 3-5 minutes
- Testing: 1 minute
- **Total: ~8 minutes**

## What Happens After Fix

Once environment variables are set and site is redeployed:

1. ✅ `/env-check` shows all green
2. ✅ Revenue scan accepts photos
3. ✅ Analysis completes without errors
4. ✅ Results show $32,400 and 4 opportunities
5. ✅ No more "Failed to send request" errors

## Need Screenshots?

If you want visual guidance, I can create screenshots showing:
1. Where to find Supabase credentials
2. Where to add variables in Netlify
3. How to trigger redeploy
4. What /env-check looks like when working

Just ask!

---

**TL;DR:**
1. Get Supabase URL + anon key from https://supabase.com/dashboard
2. Add as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Netlify
3. Redeploy site
4. Check https://on1on.live/env-check - should be all green
