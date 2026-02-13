# Edge Function Debug Guide

## The Error You're Seeing
`Failed to send a request to the Edge Function`

This error comes from a network-level failure when trying to call the Supabase edge function.

## Quick Test: Use Built-in Diagnostics

In **development mode**, you can visit:
```
http://localhost:5173/edge-function-test
```

This page will run automated tests for:
- Environment variables
- CORS preflight requests
- Actual POST requests
- Network connectivity

It shows exactly what's failing.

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
4. Try incognito/private browsing mode

### "Network connection failed"
**Cause:** Fetch failed completely
**Fix:**
1. Check internet connection
2. Try clearing browser cache
3. Try incognito/private browsing mode
4. Check if corporate firewall is blocking Supabase
5. Try on a different network (mobile hotspot)

### "Analysis failed: Server responded with XXX"
**Cause:** Edge function returned error status
**Fix:** Look at the status code:
- 400: Invalid request (check photos were uploaded correctly)
- 401/403: Authentication failed (check environment variables)
- 405: Method not allowed (POST request wasn't received)
- 500: Server error (edge function crashed, check Supabase logs)

## Comprehensive Troubleshooting

### 1. Verify Supabase URL Format
The URL should be:
- `https://qtvidboiibsercysvdhq.supabase.co` (correct)
- NOT `qtvidboiibsercysvdhq.supabase.co` (missing https)
- NOT with trailing slash

### 2. Verify Anon Key
The key should be:
- A long JWT token starting with `eyJ`
- At least 100+ characters
- NOT your service role key (different value)

### 3. Test in Incognito Mode
Browser extensions can block requests:
1. Open in incognito/private mode
2. Try the free scan again
3. If it works, disable browser extensions

### 4. Test on Different Network
Network/firewall issues:
1. Try on mobile hotspot
2. Try on a different WiFi
3. Try disabling VPN if using one

### 5. Check Supabase Status
Visit https://status.supabase.com to confirm:
- Regional API is operational
- Functions are operational
- No ongoing incidents

## Testing Directly

### Test Environment Variables are Set:
Open browser console on your deployed site and run:
```javascript
console.log({
  url: import.meta.env.VITE_SUPABASE_URL,
  key: import.meta.env.VITE_SUPABASE_ANON_KEY ? 'SET' : 'MISSING'
});
```

### Manual Edge Function Test:
Run this in browser console on your site:
```javascript
fetch('https://qtvidboiibsercysvdhq.supabase.co/functions/v1/ai-free-scan', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_ANON_KEY',
    'X-Client-Info': 'supabase-js/2.57.4',
    'Apikey': 'YOUR_ANON_KEY'
  },
  body: JSON.stringify({
    email: 'test@example.com',
    photos: [
      { url: 'https://via.placeholder.com/150', type: 'menu' },
      { url: 'https://via.placeholder.com/150', type: 'interior' },
      { url: 'https://via.placeholder.com/150', type: 'exterior' }
    ]
  })
})
.then(r => r.json())
.then(d => console.log('Response:', d))
.catch(e => console.error('Error:', e));
```

Replace `YOUR_ANON_KEY` with your actual Supabase anon key.

## Data Collection for Support

If you need help, please provide:
1. **Browser console logs** - The full error and logs
2. **Environment variable status** - Are they SET or MISSING?
3. **Edge function test page results** - From `/edge-function-test`
4. **Your Supabase region** - Where your database is hosted
5. **Network info** - Corporate network, VPN, or ISP restrictions?

## Emergency Workaround

If you need to demo immediately and can't fix the issue:
1. Use a different network (mobile hotspot)
2. Use a different browser in incognito mode
3. Use a VPN to bypass network restrictions
4. Ask another user to test (might be network-specific issue)
