# WHITE SCREEN FIX - COMPLETE RESOLUTION

## Issue Identified
The white screen was caused by **aggressive Terser minification** breaking React's internal scheduler APIs. The error was:
```
Uncaught TypeError: Cannot set properties of undefined (setting 'unstable_now')
```

## Fix Applied
Switched from Terser to esbuild minification in `vite.config.ts`:
- Removed aggressive terser compression settings
- Changed to `minify: 'esbuild'` (safer for React)
- Kept console.log dropping for production

## Build Status
**BUILD SUCCESSFUL** - All files generated correctly

## Deployment Steps

### 1. Add Environment Variables to Netlify
Before deploying, ensure these variables are set in Netlify:

**Go to:** https://app.netlify.com → Your Site → Site Settings → Environment Variables

**Add these two REQUIRED variables:**

```
VITE_SUPABASE_URL
Value: https://qtvidboiibsercysvdhq.supabase.co

VITE_SUPABASE_ANON_KEY
Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF0dmlkYm9paWJzZXJjeXN2ZGhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2ODA5NTEsImV4cCI6MjA4MTI1Njk1MX0.RHrbkikOul673Tl5T2mxoSQYDg3rapsMdevVPe3Cdn8
```

### 2. Deploy to Netlify

#### Option A: Trigger Redeploy (if code is already pushed to GitHub)
1. Go to Netlify **Deploys** tab
2. Click **"Trigger deploy"** → **"Clear cache and deploy site"**
3. Wait 2-3 minutes for deployment

#### Option B: Push to GitHub (if you have uncommitted changes)
```bash
git add .
git commit -m "Fix: Switch to esbuild minification to resolve React scheduler error"
git push origin main
```
Netlify will automatically deploy.

### 3. Verify Fix
After deployment:
1. Visit: https://on1on.netlify.app
2. Should see the landing page (not white screen)
3. Check browser console (F12) - should have no errors

## Test Locally First
Before deploying, verify the fix works locally:

```bash
npm run build
npm run preview
```

Then visit http://localhost:4173 - should work without errors.

## What Changed
**File:** `vite.config.ts`
- **Before:** Used Terser with aggressive minification (broke React)
- **After:** Using esbuild minification (safe for React)

## Technical Details
- The Terser config was mangling React's internal scheduler properties
- React Scheduler uses `unstable_now` and other internal APIs
- Aggressive terser options (`dead_code: true`, `unused: true`, `passes: 2`) broke these APIs
- esbuild minification is safer and respects framework internals

## Build Sizes
- Total bundle size: ~2.8MB (gzipped: ~700KB)
- Largest chunk: vendor-DRFuXE99.js (917kB, gzipped: 287kB)
- Build time: ~27 seconds

## Still Getting White Screen?

### Check Browser Console
1. Open site in browser
2. Press F12
3. Go to Console tab
4. Look for errors

### Common Issues After Fix
1. **"Failed to fetch"** → Supabase URL wrong in env vars
2. **"Invalid API key"** → Supabase anon key wrong in env vars
3. **Still white** → Clear browser cache (Ctrl+Shift+Delete)
4. **Module errors** → Clear Netlify cache and redeploy

## Success Indicators
When fixed, you should see:
- Landing page with hero section
- "Stop Losing $14K/Year" heading
- Green "Book Free Demo" button
- No console errors
- Network tab shows all JS/CSS loaded successfully

## Rollback Plan
If issues persist, you can rollback to a previous deploy:
1. Go to Netlify **Deploys** tab
2. Find a previous working deploy
3. Click **"Publish deploy"**

---

**FIXED:** January 13, 2026
**Root Cause:** Terser minification breaking React scheduler
**Solution:** Switched to esbuild minification
**Status:** Ready to deploy
