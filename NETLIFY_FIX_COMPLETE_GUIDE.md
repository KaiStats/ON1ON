# Netlify Deployment Fix - Complete Guide

## The Problem
The site shows a white/blank screen because **Vite environment variables are replaced at BUILD time**, not runtime. If Netlify builds without the environment variables set, they become permanently `undefined` in the JavaScript bundle.

## The Solution
You MUST set environment variables in Netlify BEFORE building.

## Step-by-Step Fix

### 1. Go to Netlify Dashboard
Visit: https://app.netlify.com/

### 2. Select Your Site
Click on your `on1on-live` site

### 3. Go to Environment Variables
- Click **Site Settings** (in the top menu)
- Scroll down to **Environment Variables** (in the left sidebar under "Build & Deploy")
- Or go directly to: `https://app.netlify.com/sites/[your-site-name]/settings/env`

### 4. Add Required Variables
Click **Add a variable** and add these TWO variables:

**Variable 1:**
```
Key: VITE_SUPABASE_URL
Value: https://qtvidboiibsercysvdhq.supabase.co
```

**Variable 2:**
```
Key: VITE_SUPABASE_ANON_KEY
Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF0dmlkYm9paWJzZXJjeXN2ZGhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2ODA5NTEsImV4cCI6MjA4MTI1Njk1MX0.RHrbkikOul673Tl5T2mxoSQYDg3rapsMdevVPe3Cdn8
```

**Important:** For both variables:
- Scope: Select "All scopes" or at minimum "Builds" and "Runtime"
- Click **Save** after adding each one

### 5. Trigger a New Deploy
After adding the variables, you MUST rebuild:

**Option A: Clear Cache and Deploy**
1. Go to **Deploys** tab
2. Click **Trigger deploy** → **Clear cache and deploy site**
3. Wait for the build to complete (2-3 minutes)

**Option B: Push a New Commit**
```bash
cd /path/to/your/project
git commit --allow-empty -m "Trigger Netlify rebuild with env vars"
git push origin main
```

### 6. Verify the Fix
Once the deploy completes:
1. Visit https://on1on.live
2. Open browser DevTools (F12)
3. Check the Console tab for any errors
4. The site should now load properly

## Why This Happened
1. **Vite's Build Process**: When Vite builds your app, it replaces `import.meta.env.VITE_*` with actual values
2. **Missing Variables**: If variables aren't set during build, they become `undefined` in the code
3. **Runtime Check**: The app checks for these variables and shows an error screen if missing
4. **White Screen**: You saw a blank screen because the error screen failed to render properly

## Verification Checklist
- [ ] Environment variables added to Netlify
- [ ] Both variables have "Builds" scope enabled
- [ ] New deploy triggered after adding variables
- [ ] Site loads without white screen
- [ ] Browser console shows no env variable errors
- [ ] Can navigate through the app

## If It Still Doesn't Work
1. **Check Build Logs**: Go to Deploys → Click latest deploy → View build logs
   - Look for "Environment variables" section
   - Verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are listed

2. **Check Deploy Preview**: Look for this in the log:
   ```
   ✓ built in 90s
   ```

3. **Hard Refresh**: On the live site, press `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)

4. **Contact Support**: If still having issues, email support@on1on.live with:
   - Your Netlify site URL
   - Screenshot of environment variables page (with values redacted)
   - Build log from failing deploy

## Security Note
The `VITE_SUPABASE_ANON_KEY` is safe to expose publicly - it's designed for client-side use and has Row Level Security (RLS) policies protecting your data. Never expose the `SERVICE_ROLE_KEY`.

---
**Status**: Fixed in commit - Now shows proper error message if env vars missing
**Date**: January 13, 2026
**Build**: Verified working locally
