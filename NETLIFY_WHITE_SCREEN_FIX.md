# WHITE SCREEN FIX - Netlify Deployment

## Problem
White screen on on1on.netlify.app

## Root Cause
Missing environment variables in Netlify. The app requires these to start.

## SOLUTION - Add Environment Variables to Netlify

### Step 1: Go to Netlify Dashboard
1. Open https://app.netlify.com
2. Select your site: **on1on**
3. Go to **Site settings** → **Environment variables**

### Step 2: Add REQUIRED Variables

Click **"Add a variable"** and add each one:

#### Critical (App Won't Start Without These):
```
VITE_SUPABASE_URL=https://qtvidboiibsercysvdhq.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF0dmlkYm9paWJzZXJjeXN2ZGhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2ODA5NTEsImV4cCI6MjA4MTI1Njk1MX0.RHrbkikOul673Tl5T2mxoSQYDg3rapsMdevVPe3Cdn8
```

#### Recommended (Features will be disabled without these):
```
VITE_APP_DOMAIN=on1on.live
VITE_APP_URL=https://on1on.live
VITE_APP_VERSION=1.0.0
VITE_CALENDLY_URL=https://calendly.com/on1on/15min
```

### Step 3: Redeploy
After adding the variables:
1. Go to **Deploys** tab
2. Click **"Trigger deploy"** → **"Clear cache and deploy site"**

### Step 4: Verify
1. Wait 2-3 minutes for deploy to complete
2. Visit https://on1on.netlify.app
3. You should see the landing page (not white screen)

## Quick Verification
If you want to verify environment variables are being read, visit:
https://on1on.netlify.app/env-check

This page will show which env vars are configured.

## If Still White Screen After Adding Env Vars

### Check Browser Console:
1. Open site in browser
2. Press F12 (DevTools)
3. Go to Console tab
4. Look for errors
5. Share any errors you see

### Common Issues:
- **"Failed to fetch"** = Supabase URL is incorrect
- **"Invalid API key"** = Supabase anon key is incorrect
- **Module errors** = Build issue (need to rebuild)

## Test Locally First
Before deploying to Netlify, verify it works locally:
```bash
npm run build
npm run preview
```

If it works locally but not on Netlify, it's definitely an environment variable issue.
