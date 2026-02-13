# Revenue Scan Error Fix - "Failed to send a request to the Edge Function"

## Issue
Getting error "Failed to send a request to the Edge Function" when trying to analyze revenue scan on production site.

## Most Likely Cause
**Supabase environment variables not configured in Netlify**

## Quick Fix Steps

### 1. Check Netlify Environment Variables

Go to your Netlify dashboard:
1. Navigate to: **Site settings > Environment variables**
2. Verify these variables are set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### 2. Get Your Supabase Credentials

From your Supabase dashboard (https://supabase.com/dashboard):
1. Select your project
2. Go to **Settings > API**
3. Copy:
   - **Project URL** → Use for `VITE_SUPABASE_URL`
   - **anon/public key** → Use for `VITE_SUPABASE_ANON_KEY`

### 3. Add Environment Variables to Netlify

In Netlify dashboard > Environment variables:

```
Key: VITE_SUPABASE_URL
Value: https://[your-project-id].supabase.co

Key: VITE_SUPABASE_ANON_KEY
Value: eyJ[your-anon-key-here...]
```

**Important:**
- Make sure to set these for **all contexts** (Production, Deploy Previews, Branch deploys)
- The keys must start with `VITE_` to be accessible in the client-side code

### 4. Trigger a Redeploy

After adding environment variables:
1. Go to **Deploys** tab
2. Click **Trigger deploy > Clear cache and deploy site**

## Alternative: Test Locally First

To verify everything works:

```bash
# 1. Create .env file if it doesn't exist
cp .env.template .env

# 2. Add your Supabase credentials to .env
# VITE_SUPABASE_URL=https://[your-project-id].supabase.co
# VITE_SUPABASE_ANON_KEY=eyJ[your-key...]

# 3. Test locally
npm run dev

# 4. Try the revenue scan on localhost:5173
```

If it works locally, the issue is definitely Netlify environment variables.

## How to Verify the Fix

1. After redeploying, open browser DevTools (F12)
2. Go to Console tab
3. Try the revenue scan again
4. You should see logs like:
   ```
   🔍 Environment Validation: {isValid: true, ...}
   📡 Invoking edge function: ai-revenue-analysis
   ✅ Edge function succeeded
   ```

## Still Not Working?

### Check Edge Function Deployment

The ai-revenue-analysis edge function should be deployed to Supabase. To redeploy:

```bash
# This is already done, but if needed, you can redeploy manually from Supabase dashboard
```

Or I can redeploy it for you if needed.

### Check Browser Console for More Details

Open DevTools Console and look for:
- Red error messages with "❌"
- Network tab > Failed requests to see exact error

### Common Error Messages

**"Configuration error: Supabase URL not found"**
→ Environment variable `VITE_SUPABASE_URL` is missing in Netlify

**"Configuration error: Supabase API key not found"**
→ Environment variable `VITE_SUPABASE_ANON_KEY` is missing in Netlify

**"HTTP 404"**
→ Edge function not deployed or wrong function name

**"HTTP 401"**
→ API key is invalid or expired

**"Failed to fetch"** or **"Network error"**
→ CORS issue or network connectivity problem

## Quick Checklist

- [ ] Supabase URL and anon key added to Netlify environment variables
- [ ] Environment variables set for all contexts (Production, Deploy Previews)
- [ ] Site redeployed after adding environment variables
- [ ] Browser cache cleared (Ctrl+Shift+R or Cmd+Shift+R)
- [ ] Edge function is deployed and active in Supabase

## Need More Help?

Run the diagnostic page:
1. Go to `/test-diagnostic` route (if available)
2. Or check browser console for detailed error logs
3. Share the console output for more specific troubleshooting

---

**Most likely solution:** Add the Supabase environment variables to Netlify and redeploy!
