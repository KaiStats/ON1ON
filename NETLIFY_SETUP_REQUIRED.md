# NETLIFY ENVIRONMENT VARIABLES REQUIRED

## Your site is NOT configured correctly!

Signup and Free Scan are failing because Netlify doesn't have the required environment variables.

## Quick Fix (5 minutes):

1. Go to: https://app.netlify.com
2. Select your ON1ON site
3. Go to **Site configuration** → **Environment variables**
4. Click "Add a variable"
5. Add these TWO variables:

```
Name: VITE_SUPABASE_URL
Value: https://qtvidboiibsercysvdhq.supabase.co
```

```
Name: VITE_SUPABASE_ANON_KEY  
Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF0dmlkYm9paWJzZXJjeXN2ZGhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2ODA5NTEsImV4cCI6MjA4MTI1Njk1MX0.RHrbkikOul673Tl5T2mxoSQYDg3rapsMdevVPe3Cdn8
```

6. Click "Trigger deploy" → "Clear cache and deploy site"
7. Wait 2-3 minutes for deployment
8. Test signup again

## Verification:
Open browser console (F12) and look for:
`[Supabase Client] Environment Check: { urlSet: true, keySet: true }`

If you see `MISSING`, the variables aren't set correctly.
