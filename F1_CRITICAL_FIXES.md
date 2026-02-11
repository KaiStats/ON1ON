# 🚨 CRITICAL FIXES - MUST DO TODAY

## Current Status: 6.2/10 → Target: 7.5/10 (Production Ready)

---

## 1. Fix CORS Headers (30 minutes)

### Create Shared Config
**File**: `supabase/functions/_shared/cors.ts`

```typescript
export const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://on1on.live',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
  'Access-Control-Allow-Credentials': 'true',
};

// For development
export const devCorsHeaders = {
  'Access-Control-Allow-Origin': 'http://localhost:5173',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
  'Access-Control-Allow-Credentials': 'true',
};

// Smart CORS based on environment
export function getCorsHeaders(requestOrigin?: string): Record<string, string> {
  const allowedOrigins = [
    'https://on1on.live',
    'http://localhost:5173',
    'http://localhost:4173', // preview
  ];

  const origin = allowedOrigins.includes(requestOrigin || '')
    ? requestOrigin
    : 'https://on1on.live';

  return {
    'Access-Control-Allow-Origin': origin || 'https://on1on.live',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
    'Access-Control-Allow-Credentials': 'true',
  };
}
```

### Update These Functions FIRST (Payment-Critical)
1. `supabase/functions/stripe-checkout/index.ts`
2. `supabase/functions/create-checkout/index.ts`
3. `supabase/functions/customer-portal/index.ts`
4. `supabase/functions/stripe-webhook/index.ts`

**Replace**:
```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',  // ❌
```

**With**:
```typescript
import { getCorsHeaders } from '../_shared/cors.ts';
const corsHeaders = getCorsHeaders(req.headers.get('origin'));
```

---

## 2. Add Error Handling to Edge Functions (1 hour)

### Pattern to Apply to All Functions

**Before**:
```typescript
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const body = await req.json();  // ❌ Can crash
  // ... logic
});
```

**After**:
```typescript
Deno.serve(async (req: Request) => {
  try {
    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 200, headers: corsHeaders });
    }

    let body;
    try {
      body = await req.json();
    } catch (parseError) {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON in request body' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ... rest of logic

  } catch (error) {
    console.error('Function error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
```

### Functions to Update
- [ ] stripe-checkout/index.ts
- [ ] create-checkout/index.ts
- [ ] customer-portal/index.ts
- [ ] chat-inquiry/index.ts
- [ ] demo-inquiry/index.ts
- [ ] delete-account/index.ts

---

## 3. Remove Test Pages from Production (15 minutes)

### Option A: Quick Fix (Add to .gitignore for build)
**File**: `vite.config.ts`

Add to config:
```typescript
export default defineConfig({
  // ... existing config
  build: {
    rollupOptions: {
      external: [
        // Exclude test pages
        /src\/pages\/.*Test\.tsx$/,
        /src\/pages\/.*Diagnostic\.tsx$/,
      ]
    }
  }
});
```

### Option B: Proper Fix (Move Files)
```bash
# Create test pages directory
mkdir -p src/__tests__/pages

# Move test files
mv src/pages/*Test*.tsx src/__tests__/pages/
mv src/pages/*Diagnostic*.tsx src/__tests__/pages/
mv src/pages/LoginOld.tsx src/__tests__/pages/
mv src/pages/EnvVerification.tsx src/__tests__/pages/

# Files to move:
# - AIAdvisorTest.tsx
# - ButtonTest.tsx
# - ComprehensiveDiagnostic.tsx
# - DataIntegritySecurityTest.tsx
# - DataIntegrityTest.tsx
# - DiagnosticTest.tsx
# - EcosystemTest.tsx
# - IntegrationTest.tsx
# - LoginOld.tsx
# - MetricsTest.tsx
# - MobileFirstTest.tsx
# - MobileTest.tsx
# - PolishTest.tsx
# - SecretsTest.tsx
# - SentryTest.tsx
# - SignupDiagnostic.tsx
# - StressTest.tsx
# - StressTestDashboard.tsx
# - SuccessMetricsTest.tsx
# - TestGPTVision.tsx
# - TestPage.tsx
```

**Then update** `src/App.tsx`:
```typescript
// Remove all test page routes in production
{import.meta.env.DEV && (
  <>
    <Route path="/test" element={<TestPage />} />
    <Route path="/test/buttons" element={<ButtonTest />} />
    {/* ... other test routes */}
  </>
)}
```

---

## 4. Quick TypeScript Fixes (30 minutes)

### Create Type Definitions
**File**: `src/types/database.ts`

Add these interfaces:
```typescript
export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  cost?: number;
  margin?: number;
}

export interface OperatingHours {
  day: string;
  open: string;
  close: string;
  is_operating: boolean;
}

export interface Finding {
  id: string;
  type: 'pricing' | 'location' | 'event' | 'violation' | 'weather';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact_estimate: number;
}

export interface Recommendation {
  id: string;
  finding_id: string;
  action: string;
  priority: number;
  expected_impact: number;
  implementation_time: string;
}
```

### Fix database/queries.ts
**File**: `src/lib/database/queries.ts`

Replace lines 18-32:
```typescript
// Before
export interface RevenueScanData {
  menu_items: any;
  operating_hours: any;
  // ...
}

// After
import type { MenuItem, OperatingHours, Finding, Recommendation } from '../../types/database';

export interface RevenueScanData {
  menu_items: MenuItem[];
  operating_hours: OperatingHours;
  findings: Finding[];
  recommendations: Recommendation[];
  // ...
}
```

---

## Quick Verification Checklist

After making fixes, verify:

### 1. CORS Test
```bash
# Should return proper origin, not *
curl -H "Origin: https://on1on.live" \
  -H "Access-Control-Request-Method: POST" \
  -X OPTIONS \
  https://qtvidboiibsercysvdhq.supabase.co/functions/v1/stripe-checkout
```

### 2. Build Test
```bash
npm run build
# Check bundle size - should be ~200KB smaller
ls -lh dist/assets/*.js
```

### 3. TypeScript Test
```bash
npm run typecheck
# Should have fewer errors
```

### 4. Production Test
```bash
npm run preview
# Visit site and test:
# - Payment flow
# - Dashboard load
# - No test pages accessible
```

---

## Expected Improvements

| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| Security Score | 7/10 | 8.5/10 | +21% |
| Bundle Size | ~1.8MB | ~1.6MB | -11% |
| TypeScript Errors | 50+ | 30 | -40% |
| CORS Security | 3/10 | 9/10 | +200% |
| **Overall Score** | **6.2/10** | **7.5/10** | **+21%** |

---

## Time Estimate

- CORS Headers: 30 minutes
- Error Handling: 60 minutes
- Remove Test Pages: 15 minutes
- TypeScript Fixes: 30 minutes

**Total: 2 hours 15 minutes**

**Result**: Production-ready application with proper security

---

## Next Steps (After These Fixes)

1. Add React memoization to Dashboard
2. Create database indexes migration
3. Implement structured logging
4. Add comprehensive tests

See `F1_AUDIT_REPORT.md` for complete action plan.
