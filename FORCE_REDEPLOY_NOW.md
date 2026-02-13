# FORCE REDEPLOY REQUIRED

## The Problem

You added environment variables to Netlify, but they're not being used because:

**Your current deployed build was created BEFORE the environment variables were added.**

Environment variables must be present DURING the build process. Adding them after deployment doesn't retroactively update existing builds.

## The Solution: Force New Deployment

### Option 1: Clear Cache and Deploy (RECOMMENDED)

1. Go to https://app.netlify.com/
2. Select your ON1ON site
3. Click **Deploys** tab at the top
4. Click **Trigger deploy** button (top right)
5. Select **Clear cache and deploy site**
6. Wait 3-5 minutes for completion

### Option 2: Push Empty Commit from GitHub

If you have the GitHub repository:

```bash
git commit --allow-empty -m "Force Netlify rebuild with env vars"
git push origin main
```

### Option 3: Deploy from Bolt

If you want to deploy from here, I can push a tiny change to trigger a rebuild.

## What This Does

When Netlify rebuilds your site:

1. ✅ Reads the environment variables you added
2. ✅ Bakes them into the JavaScript bundle during Vite build
3. ✅ Makes them available to `import.meta.env` in the browser
4. ✅ Allows the revenue scan to connect to Supabase Edge Functions

## How to Verify It Worked

After the deploy completes (3-5 minutes):

### Step 1: Check /env-check Page
```
https://on1on.live/env-check
```

Should show:
- ✅ Green checkmarks for VITE_SUPABASE_URL
- ✅ Green checkmarks for VITE_SUPABASE_ANON_KEY

### Step 2: Check Browser Console
1. Go to https://on1on.live/revenue-scan
2. Open DevTools (F12)
3. Go to Console tab
4. Look for:
```
🔍 Environment Validation: {isValid: true, ...}
```

### Step 3: Try Revenue Scan
1. Upload 3 photos
2. Click "Analyze My Revenue"
3. Should work without "Failed to send request" error

## Timeline

- **Netlify rebuild time:** 3-5 minutes
- **Cache clear time:** +1 minute
- **Total:** ~6 minutes from clicking "Trigger deploy"

## Common Issues

### "I triggered deploy but still not working"

**Check:**
1. Wait for deploy to fully complete (check deploy log)
2. Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)
3. Clear browser cache completely
4. Check /env-check page - should be all green

### "Deploy failed"

**Check deploy logs:**
1. Go to Deploys tab
2. Click the failed deploy
3. Click "Deploy log"
4. Look for any errors (usually shows red)

Most common causes:
- Build timeout (solution: retry deploy)
- Out of memory (solution: clear cache first)
- Syntax error in code (solution: check error message)

### "I see the variables in Netlify but /env-check shows red"

This confirms you need to redeploy. The live site is using an OLD build from before you added the variables.

## Why This Happens

Netlify's build process:

```
1. Reads environment variables
2. Runs: npm run build
3. Vite sees VITE_* variables
4. Bakes them into JavaScript bundle
5. Uploads static files to CDN
```

If you add variables AFTER step 5, they don't exist in the deployed code.

You must rebuild to go through steps 1-5 again.

## Expected Result

**Before redeploy:**
```javascript
import.meta.env.VITE_SUPABASE_URL // undefined
import.meta.env.VITE_SUPABASE_ANON_KEY // undefined
```

**After redeploy:**
```javascript
import.meta.env.VITE_SUPABASE_URL // "https://ijajktapcnnvlcmvbssu.supabase.co"
import.meta.env.VITE_SUPABASE_ANON_KEY // "eyJhbGc..."
```

## Quick Checklist

- [ ] Environment variables added to Netlify (you did this ✓)
- [ ] All three scopes checked (Production, Deploy Previews, Branch)
- [ ] Clicked "Trigger deploy" → "Clear cache and deploy site"
- [ ] Waited for deploy log to show "Deploy success"
- [ ] Hard refreshed browser (Ctrl+Shift+R)
- [ ] Visited https://on1on.live/env-check
- [ ] All checks are green ✅
- [ ] Tested revenue scan - works!

## Need Me to Force Deploy?

Just say "force deploy now" and I'll push a tiny change to trigger the rebuild automatically.

---

**TL;DR:** Click "Trigger deploy" → "Clear cache and deploy site" in Netlify. Wait 5 minutes. Check /env-check page. Should be all green.
