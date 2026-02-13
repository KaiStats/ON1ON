# CRITICAL: Netlify Environment Variables Required

## White Screen Fix - Add These to Netlify NOW

The site is showing a white screen because these environment variables are missing:

### Go to: Netlify Dashboard > Site Settings > Environment Variables

**Required (App Will Not Start Without These):**

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Recommended:**

```
VITE_APP_DOMAIN=on1on.live
VITE_APP_URL=https://on1on.live
VITE_APP_VERSION=1.0.0
VITE_CALENDLY_URL=your_calendly_url
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_key
```

### Steps to Fix:

1. Go to: https://app.netlify.com/sites/[YOUR-SITE]/configuration/env
2. Click "Add a variable"
3. Add each variable above
4. Click "Save"
5. Trigger a redeploy (or push new commit)

### How to Get Supabase Credentials:

1. Go to: https://supabase.com/dashboard
2. Select your project
3. Go to Project Settings > API
4. Copy:
   - Project URL → `VITE_SUPABASE_URL`
   - anon/public key → `VITE_SUPABASE_ANON_KEY`

The app checks for these variables at startup (see src/main.tsx line 83-98) and will show an error screen if they're missing.
