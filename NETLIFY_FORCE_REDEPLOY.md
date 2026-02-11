# Force Clean Redeploy on Netlify

## The Problem
"l is not a function" = Netlify is serving a corrupted/old build from cache

## Solution Steps

### Option 1: Clear Cache & Redeploy (RECOMMENDED)
1. Go to **Netlify Dashboard**
2. Select your site
3. Go to **Site Settings** → **Build & deploy** → **Build settings**
4. Click **"Clear cache and deploy site"**

### Option 2: Manual Trigger
1. Go to **Deploys** tab
2. Click **"Trigger deploy"** → **"Clear cache and deploy site"**

### Option 3: Force via Environment Variable Change
1. Go to **Site Settings** → **Environment variables**
2. Add a new variable: `FORCE_REBUILD=true`
3. Save
4. Go back to **Deploys** and trigger new deploy

### Option 4: Delete & Redeploy
1. Go to **Site Settings** → **Danger Zone**
2. Click **"Delete deploy"** on the latest deploy
3. Redeploy from **Deploys** tab

## Verification After Deploy

1. Wait for build to complete (watch the logs)
2. Visit: `https://on1on.live`
3. Open browser console (F12)
4. Check for errors
5. If you see the error screen from main.tsx, env vars are correct
6. If page loads = SUCCESS!

## Common Issues

### If Still Getting Error:
1. **Check Build Logs** - Look for any warnings or errors
2. **Verify Node Version** - Should be 18.x or higher
3. **Check Public Folder** - Ensure all assets copied
4. **CDN Cache** - May need to wait 5-10 minutes for CDN propagation

### Clear CDN Cache:
- Netlify Dashboard → **Asset optimization** → **Purge cache**
- Or add query param: `https://on1on.live/?v=2` to bypass cache

## Emergency: Deploy from Local

If nothing works, deploy your local `dist` folder:

```bash
# Build locally
npm run build

# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --dir=dist --prod
```

## Build Command Verification

Ensure these settings in Netlify:
- **Build command**: `npm run build` or `npx vite build`
- **Publish directory**: `dist`
- **Node version**: 18.x (set in **Site Settings** → **Environment** → **Node version**)
