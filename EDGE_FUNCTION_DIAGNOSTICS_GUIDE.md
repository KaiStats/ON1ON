# Edge Function Diagnostics Guide

## Problem: "Failed to send a request to the Edge Function"

This error occurs when the client cannot communicate with Supabase Edge Functions. This guide helps diagnose and fix the issue.

## Root Causes

### 1. **Missing or Invalid Supabase Credentials**
- `VITE_SUPABASE_URL` not set
- `VITE_SUPABASE_ANON_KEY` not set
- Invalid URL format (not starting with https://)
- Malformed JWT key

**Check:** Look at the config status panel in dev mode on `/free-scan` or `/revenue-scan`

### 2. **CORS Issues**
- Browser blocks request due to missing CORS headers
- Origin not in allowed list

**Check:** Open browser DevTools → Network tab, look for CORS errors

### 3. **Edge Function Not Deployed**
- Function not yet deployed to Supabase
- Function deployment failed

**Check:** Run `supabase functions list` or check Supabase dashboard

### 4. **Network Connectivity**
- Client offline
- Firewall blocking request
- ISP/network issue

**Check:** Try loading supabase.live in browser

### 5. **Authentication Issues**
- Expired or invalid JWT token
- User session expired

**Check:** Try logging in again

## Diagnostic Tools

### Automated Diagnostics (Development Mode Only)

When you get the error on `/revenue-scan` page:

1. A "Run Diagnostics" button appears in error message (dev mode)
2. Click it and check browser console
3. Look for output like:

```
🚀 Starting Edge Function Diagnostics...

📡 Testing edge function call...
✅ Edge function call succeeded

📡 Testing direct fetch to: https://[project].supabase.co/functions/v1/ai-revenue-analysis
✅ Direct fetch succeeded

📊 Diagnostics Report: {...}
```

### Manual Diagnostics

Open browser console and run:

```javascript
// Test 1: Check credentials
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('Anon Key set:', !!import.meta.env.VITE_SUPABASE_ANON_KEY);

// Test 2: Check env validation
import { validateSupabaseEnv } from '/src/lib/envValidation.ts';
const envStatus = validateSupabaseEnv();
console.log('Env Status:', envStatus);

// Test 3: Test direct fetch
const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-revenue-analysis`;
const response = await fetch(url, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
  },
  body: JSON.stringify({
    scanId: 'test',
    menuImageUrl: 'https://via.placeholder.com/300',
    interiorImageUrl: 'https://via.placeholder.com/300',
    exteriorImageUrl: 'https://via.placeholder.com/300',
  }),
});

console.log('Response status:', response.status);
console.log('Response:', await response.json());
```

### Browser DevTools Check

1. **Application tab**: Check if cookies/storage are cleared
2. **Network tab**: Filter by `/functions/v1/` calls
   - Look for the request
   - Check response status (should be 200)
   - Check response headers for CORS headers
3. **Console tab**: Look for:
   - CORS errors
   - Network errors
   - Auth errors

## Common Solutions

### Solution 1: Verify Environment Variables

**Local Development:**
```bash
# Check .env file has both:
cat .env | grep VITE_SUPABASE

# Should show:
# VITE_SUPABASE_URL=https://xxxxx.supabase.co
# VITE_SUPABASE_ANON_KEY=eyJ...
```

**Netlify Deployment:**
1. Go to Netlify dashboard
2. Site settings → Environment variables
3. Ensure both variables are set
4. Click "Trigger deploy" to rebuild

### Solution 2: Clear Browser Cache

```bash
# Local dev
1. Close dev server (Ctrl+C)
2. rm -rf node_modules/.vite
3. npm run dev
```

**Browser:**
1. DevTools → Application tab → Storage → Clear Site Data
2. Hard refresh (Cmd+Shift+R or Ctrl+Shift+F5)

### Solution 3: Check Network Connectivity

```bash
# Test if you can reach Supabase
curl https://[your-project].supabase.co/health

# Should return 200
```

### Solution 4: Verify Edge Function is Deployed

```bash
# Check function status
curl https://[your-project].supabase.co/functions/v1/ai-revenue-analysis \
  -H "Authorization: Bearer $ANON_KEY"

# Should return either:
# - 200 with valid response
# - 400/500 with error (but still connected)
# NOT: connection refused or timeout
```

## What Each Edge Function Expects

### `ai-revenue-analysis`
- **Method:** POST
- **Auth:** `verifyJWT: false`
- **Body:**
  ```json
  {
    "scanId": "string (optional)",
    "menuImageUrl": "string (required)",
    "interiorImageUrl": "string (required)",
    "exteriorImageUrl": "string (required)"
  }
  ```

### `send-report-email`
- **Method:** POST
- **Auth:** `verifyJWT: true`
- **Body:**
  ```json
  {
    "to": "email@example.com",
    "name": "string",
    "reportUrl": "string"
  }
  ```

### `chat-inquiry`
- **Method:** POST
- **Auth:** `verifyJWT: false`
- **Body:**
  ```json
  {
    "name": "string",
    "email": "string",
    "phone": "string (optional)",
    "message": "string"
  }
  ```

## Error Messages and Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| "Connection issue: Unable to reach analysis service" | Network/CORS problem | Check internet, clear cache, check CORS headers |
| "Analysis is taking longer than expected" | Timeout (>30s) | Try again, check server logs |
| "Authentication error. Please log in again" | Invalid auth token | Clear cookies, log in again |
| "Too many requests" | Rate limited | Wait a minute, try again |
| CORS error in console | Missing CORS headers | Check edge function cors.ts, ensure origin is whitelisted |

## Debugging Checklist

- [ ] Supabase URL set and valid
- [ ] Anon key set and valid
- [ ] Browser can reach `https://[project].supabase.co`
- [ ] No CORS errors in DevTools
- [ ] All 3 images uploaded before clicking Analyze
- [ ] Not rate limited (try after 1 minute)
- [ ] Cache cleared
- [ ] Page refreshed (F5)
- [ ] Logged in with valid session
- [ ] Edge function deployed in Supabase
- [ ] No typos in function names

## Production Deployment Checklist

Before deploying to production:

1. **Netlify Environment Variables:**
   - [ ] `VITE_SUPABASE_URL` set
   - [ ] `VITE_SUPABASE_ANON_KEY` set
   - [ ] Trigger rebuild after setting

2. **Edge Functions:**
   - [ ] All functions deployed
   - [ ] All functions ACTIVE status
   - [ ] Test each one manually

3. **CORS:**
   - [ ] Add production domain to `_shared/cors.ts`
   - [ ] Redeploy all edge functions

4. **Testing:**
   - [ ] Test on production before announcing
   - [ ] Check browser DevTools for errors
   - [ ] Monitor Supabase logs for errors

## Getting Help

If diagnostics show everything is configured correctly but it still fails:

1. Check Supabase dashboard → Edge Functions → Logs
2. Look for error messages
3. Check Request/Response headers
4. Contact Supabase support with:
   - Function name
   - Error message
   - Function logs
   - Request/response headers

## Tips for Developers

### Local Testing

```typescript
// Import diagnostic tool
import { runAllDiagnostics } from '@/lib/edgeFunctionDiagnostics';

// Run on page load
useEffect(() => {
  if (import.meta.env.DEV) {
    runAllDiagnostics().then(results => {
      console.log('Diagnostics complete:', results);
    });
  }
}, []);
```

### Add Debug Logging

```typescript
// In any component calling edge functions
const { data, error } = await supabase.functions.invoke('function-name', {
  body: requestData,
});

if (error) {
  console.error('Edge function error:', {
    functionName: 'function-name',
    errorMessage: error.message,
    statusCode: error.statusCode,
    timestamp: new Date().toISOString(),
  });
}
```

### Monitor Production

1. Set up Sentry or similar error tracking
2. Log all edge function failures
3. Alert on repeated failures
4. Monitor response times
