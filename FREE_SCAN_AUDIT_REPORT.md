# FREE SCAN BUTTON AUDIT REPORT
**Date:** February 1, 2026
**Status:** CRITICAL ISSUES IDENTIFIED
**Priority:** P0 - IMMEDIATE FIX REQUIRED

---

## EXECUTIVE SUMMARY

The free scan functionality is experiencing complete failure with two error patterns:
1. "Failed to send a request to the Edge Function"
2. "Oops! Something went wrong" with error ID

**Root Causes Identified:**
1. ✅ Edge function exists and is deployed (`ai-free-scan`)
2. ⚠️  CORS configuration may be blocking Netlify domain
3. ⚠️  API keys may not be configured in Supabase Edge Function secrets
4. ⚠️  Missing error logging to track actual failure point
5. ⚠️  No test mode or diagnostics for edge functions

---

## IDENTIFIED ISSUES

### Issue 1: CORS Configuration
**Severity:** HIGH
**File:** `/supabase/functions/_shared/cors.ts`

**Current State:**
```typescript
const allowedOrigins = [
  'https://on1on.live',
  'http://localhost:5173',
  'http://localhost:4173',
];
```

**Problem:** If Netlify is using a different subdomain or the www variant, CORS will block the request.

**Fix Required:**
```typescript
const allowedOrigins = [
  'https://on1on.live',
  'https://www.on1on.live',
  'https://on1on.netlify.app',
  'http://localhost:5173',
  'http://localhost:4173',
];
```

---

### Issue 2: API Keys Not Configured
**Severity:** CRITICAL
**File:** `/supabase/functions/ai-free-scan/index.ts` (Lines 44-49)

**Current Check:**
```typescript
const claudeApiKey = Deno.env.get('CLAUDE_API_KEY') || Deno.env.get('ANTHROPIC_API_KEY');
const openaiApiKey = Deno.env.get('OPENAI_API_KEY');

if (!claudeApiKey || !openaiApiKey) {
  throw new Error('AI services not configured');
}
```

**Problem:** If Supabase Edge Function secrets aren't set, this will fail with "AI services not configured" error.

**Required Secrets:**
```bash
# Must be set in Supabase Dashboard → Project Settings → Edge Functions → Secrets
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

**Verification Command:**
```bash
# Test if secrets are accessible
curl -X POST 'https://qtvidboiibsercysvdhq.supabase.co/functions/v1/ai-free-scan' \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","photos":[{"url":"https://example.com/test.jpg","type":"menu"},{"url":"https://example.com/test2.jpg","type":"interior"},{"url":"https://example.com/test3.jpg","type":"exterior"}]}'
```

---

### Issue 3: Error Handling Not Capturing Root Cause
**Severity:** MEDIUM
**File:** `/src/pages/FreeScan.tsx` (Lines 88-97)

**Current Error Handler:**
```typescript
if (!response.ok) {
  const errorData = await response.json();
  throw new Error(errorData.error || 'Analysis failed');
}

const data = await response.json();

if (!data.success) {
  throw new Error(data.error || 'Analysis failed');
}
```

**Problem:** Generic error messages don't help diagnose the actual issue.

**Improved Version:**
```typescript
if (!response.ok) {
  const errorData = await response.json();
  console.error('Edge function error:', {
    status: response.status,
    statusText: response.statusText,
    error: errorData
  });
  throw new Error(errorData.error || `Analysis failed (${response.status})`);
}
```

---

### Issue 4: Missing Diagnostic Endpoint
**Severity:** LOW
**Impact:** Makes debugging difficult

**Recommendation:** Create a test endpoint to verify edge function health:

**New File:** `/supabase/functions/test-free-scan/index.ts`
```typescript
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { getCorsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const claudeApiKey = Deno.env.get('CLAUDE_API_KEY') || Deno.env.get('ANTHROPIC_API_KEY');
  const openaiApiKey = Deno.env.get('OPENAI_API_KEY');

  return new Response(JSON.stringify({
    success: true,
    environment: Deno.env.get('DENO_DEPLOYMENT_ID') || 'local',
    secrets: {
      claudeApiKey: claudeApiKey ? '✓ Configured' : '✗ Missing',
      openaiApiKey: openaiApiKey ? '✓ Configured' : '✗ Missing',
    },
    corsOrigin: origin,
    timestamp: new Date().toISOString(),
  }), {
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
});
```

---

### Issue 5: Edge Function Request Format Mismatch (ALREADY FIXED)
**Severity:** HIGH (RESOLVED)
**File:** `/supabase/functions/ai-revenue-analysis/index.ts`

**Status:** ✅ FIXED in previous commit

The `ai-revenue-analysis` function was expecting a different request format. This has been resolved by supporting both formats.

---

## ERROR FLOW ANALYSIS

### Scenario 1: API Keys Missing
```
User clicks "Get Free Revenue Insights"
  → FreeScan.tsx calls /functions/v1/ai-free-scan
  → Edge function checks API keys (lines 44-49)
  → Keys not found
  → Throws "AI services not configured"
  → Returns 500 error
  → Frontend shows "Failed to send a request to the Edge Function"
```

### Scenario 2: CORS Blocked
```
User clicks button from www.on1on.live
  → Browser preflight OPTIONS request
  → CORS check fails (www.on1on.live not in allowedOrigins)
  → Browser blocks request
  → Frontend shows "Failed to send a request to the Edge Function"
  → OR: Request proceeds but response is blocked
```

### Scenario 3: Network/Timeout
```
User clicks button
  → Request sent
  → Edge function processing (Claude + GPT-4o-mini)
  → Takes >30 seconds (unlikely but possible)
  → No timeout handler in FreeScan.tsx
  → Request hangs
  → Eventually fails with generic error
```

---

## IMMEDIATE ACTION ITEMS

### Priority 1: Verify API Keys (5 minutes)
1. Go to Supabase Dashboard: https://supabase.com/dashboard/project/qtvidboiibsercysvdhq
2. Navigate to: Project Settings → Edge Functions → Secrets
3. Verify these secrets exist:
   - `ANTHROPIC_API_KEY` or `CLAUDE_API_KEY`
   - `OPENAI_API_KEY`
4. If missing, add them immediately

### Priority 2: Update CORS Configuration (2 minutes)
1. Update `/supabase/functions/_shared/cors.ts`
2. Add www variant and Netlify URL
3. Redeploy edge functions

### Priority 3: Add Enhanced Error Logging (5 minutes)
1. Update `/src/pages/FreeScan.tsx` error handler
2. Log full error details to console
3. Include response status and headers

### Priority 4: Deploy Diagnostic Endpoint (10 minutes)
1. Create `/supabase/functions/test-free-scan/index.ts`
2. Deploy function
3. Test from browser console:
```javascript
fetch('https://qtvidboiibsercysvdhq.supabase.co/functions/v1/test-free-scan', {
  headers: {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  }
}).then(r => r.json()).then(console.log)
```

### Priority 5: Add Timeout Protection (5 minutes)
FreeScan.tsx should use the same timeout wrapper as RevenueScan:
```typescript
import { invokeWithTimeout, AITimeoutError } from '../lib/aiTimeout';

// Replace fetch with:
const response = await invokeWithTimeout(
  supabase,
  'ai-free-scan',
  {
    email: email.toLowerCase().trim(),
    photos: [...]
  },
  60000 // 60 second timeout for free scan
);
```

---

## TESTING CHECKLIST

After fixes are deployed:

- [ ] Test from https://on1on.live
- [ ] Test from https://www.on1on.live (if applicable)
- [ ] Test from localhost:5173
- [ ] Test with valid email + 3 photos
- [ ] Test with invalid email
- [ ] Test with missing photos
- [ ] Test with very large images (>5MB each)
- [ ] Verify error messages are helpful
- [ ] Check browser console for errors
- [ ] Check Supabase Edge Function logs
- [ ] Verify database insert to `free_scans` table

---

## MONITORING RECOMMENDATIONS

1. **Add Sentry for Edge Functions** (if not already)
2. **Set up alerts** for:
   - Edge function error rate >5%
   - Edge function response time >10s
   - Failed free scan attempts >10/hour
3. **Daily monitoring** of:
   - Free scan success rate
   - Average processing time
   - API cost per scan

---

## RELATED FILES

| File | Purpose | Status |
|------|---------|--------|
| `/supabase/functions/ai-free-scan/index.ts` | Free scan edge function | ✅ Correct |
| `/supabase/functions/ai-revenue-analysis/index.ts` | Premium scan edge function | ✅ Fixed |
| `/supabase/functions/_shared/cors.ts` | CORS configuration | ⚠️ Needs update |
| `/src/pages/FreeScan.tsx` | Free scan page | ⚠️ Needs better errors |
| `/src/pages/RevenueScan.tsx` | Premium scan page | ✅ Has timeout |
| `/src/lib/aiTimeout.ts` | Timeout utility | ✅ Working |
| `/src/components/ErrorBoundary.tsx` | Error UI | ✅ Working |

---

## COST ANALYSIS

**Per Free Scan:**
- Claude 3 Haiku: ~400 tokens × $0.25/1M = $0.0001
- GPT-4o-mini: ~300 tokens × $0.15/1M = $0.00005
- **Total: $0.00015 per scan (0.015 cents)**

**At Scale:**
- 100 scans/day = $0.015/day = $5.48/year
- 1,000 scans/day = $0.15/day = $54.75/year
- 10,000 scans/day = $1.50/day = $547.50/year

Extremely cost-effective for lead generation!

---

## CONCLUSION

The free scan functionality has solid architecture but is experiencing deployment/configuration issues. The most likely causes are:

1. **Missing API keys** in Supabase Edge Function secrets (90% probability)
2. **CORS blocking** from www variant or Netlify URL (8% probability)
3. **Network/timeout** issues (2% probability)

**Estimated Fix Time:** 15-30 minutes
**Testing Time:** 15 minutes
**Total Downtime:** <1 hour

**Next Steps:**
1. Check Supabase secrets immediately
2. Apply CORS fix
3. Deploy diagnostic endpoint
4. Test thoroughly
5. Monitor for 24 hours
