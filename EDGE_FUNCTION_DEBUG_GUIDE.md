# Edge Function Debug Guide

## The Error You're Seeing
`Failed to send a request to the Edge Function`

This error comes from a network-level failure when trying to call the Supabase edge function.

## Debug Steps (In Order)

### Step 1: Open Browser Console
1. Open your deployed site
2. Press F12 or right-click → Inspect
3. Go to Console tab
4. Look for these logs:

### Step 2: Check Environment Variables
Look for this log:
```
🔍 Environment check: { hasUrl: true/false, hasKey: true/false, url: '...' }
```

**If you see `hasUrl: false` or `hasKey: false`:**
- Environment variables are NOT set in Netlify
- Go to Netlify dashboard → Site settings → Environment variables
- Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
- Redeploy with cache clear

### Step 3: Check Network Request
Look for these logs:
```
📡 Calling edge function: https://qtvidboiibsercysvdhq.supabase.co/functions/v1/ai-free-scan
📦 Sending request to edge function with body: { email: 'xxx', photoCount: 3 }
```

### Step 4: Check Error Details
If the request fails, you'll see:
```
❌ Network fetch failed: { message: '...', name: '...', stack: '...' }
```

## Common Error Messages & Solutions

### "Configuration error: Supabase credentials not found"
**Cause:** Environment variables missing
**Fix:**
1. Go to Netlify dashboard
2. Site settings → Environment variables
3. Add VITE_SUPABASE_URL = https://qtvidboiibsercysvdhq.supabase.co
4. Add VITE_SUPABASE_ANON_KEY = (the long JWT token)
5. Trigger deploy → Clear cache and deploy

### "Unable to connect to analysis service"
**Cause:** CORS or network error
**Fix:**
1. Check if Supabase is down: https://status.supabase.com
2. Try a different network/browser
3. Disable browser extensions that might block requests

### "Network connection failed"
**Cause:** Fetch failed completely
**Fix:**
1. Check internet connection
2. Try clearing browser cache
3. Try incognito/private browsing mode
4. Check if corporate firewall is blocking Supabase

### "Analysis failed: Server responded with XXX"
**Cause:** Edge function returned error status
**Fix:** Look at the status code:
- 400: Invalid request (check photos were uploaded correctly)
- 401/403: Authentication failed (check environment variables)
- 500: Server error (edge function crashed, check Supabase logs)

## Testing Directly

### Test Environment Variables are Set:
Open browser console on your deployed site and run:
```javascript
console.log({
  url: import.meta.env.VITE_SUPABASE_URL,
  key: import.meta.env.VITE_SUPABASE_ANON_KEY ? 'SET' : 'MISSING'
});
```

### Test Edge Function Directly:
Run this in browser console on your site:
```javascript
fetch('https://qtvidboiibsercysvdhq.supabase.co/functions/v1/ai-free-scan', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_ANON_KEY',
    'apikey': 'YOUR_ANON_KEY'
  },
  body: JSON.stringify({
    email: 'test@example.com',
    photos: [
      { url: 'https://example.com/1.jpg', type: 'menu' },
      { url: 'https://example.com/2.jpg', type: 'interior' },
      { url: 'https://example.com/3.jpg', type: 'exterior' }
    ]
  })
})
.then(r => r.json())
.then(d => console.log('Response:', d))
.catch(e => console.error('Error:', e));
```

## Still Not Working?

If you've:
1. ✅ Set environment variables in Netlify
2. ✅ Cleared cache and redeployed
3. ✅ Confirmed variables show in console
4. ✅ Tested direct fetch and it works

Then the issue is likely:
- Browser extension blocking the request (try incognito mode)
- Corporate firewall/VPN blocking Supabase
- ISP blocking the request
- Temporary Supabase outage (check status.supabase.com)

## Emergency Workaround

If you need to demo immediately and can't fix the issue:
1. Use a different network (mobile hotspot)
2. Use a different browser in incognito mode
3. Use a VPN to bypass network restrictions

## Need More Help?

Send me the browser console logs showing:
1. The environment check log
2. The network fetch error log
3. Any other error messages

This will tell me exactly what's failing.
