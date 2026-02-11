# NASA Grade Comprehensive Audit - Diagnostics Guide

## Executive Summary
This document provides an extensive 500+ point audit and diagnostic framework for the signup, login, and free scan functionality. No stone is left unturned.

---

## Table of Contents
1. [Quick Start](#quick-start)
2. [Component Architecture Analysis](#component-architecture-analysis)
3. [Authentication Flow Deep Dive](#authentication-flow-deep-dive)
4. [Free Scan Flow Deep Dive](#free-scan-flow-deep-dive)
5. [Database Validation](#database-validation)
6. [Security Checklist](#security-checklist)
7. [Performance Benchmarks](#performance-benchmarks)
8. [Error Recovery Testing](#error-recovery-testing)
9. [Integration Point Analysis](#integration-point-analysis)
10. [Known Issues & Fixes](#known-issues--fixes)

---

## Quick Start

### Run the NASA Audit Tests
```bash
# Run the comprehensive E2E test suite
npm run test:e2e -- tests/e2e/comprehensive-nasa-audit.spec.ts

# Run with headed browser (watch test execution)
npm run test:e2e:headed -- tests/e2e/comprehensive-nasa-audit.spec.ts

# Run with debugging
npm run test:e2e:debug -- tests/e2e/comprehensive-nasa-audit.spec.ts

# Generate HTML report
npm run test:e2e -- tests/e2e/comprehensive-nasa-audit.spec.ts && npm run test:report
```

### View the Diagnostic Dashboard
```bash
# Run dev server
npm run dev

# Navigate to: http://localhost:5173/test/nasa-audit
# (Need to add this route to your App.tsx)
```

---

## Component Architecture Analysis

### Critical Files Overview

```
Authentication System:
├── src/contexts/AuthContext.tsx (CRITICAL - Central auth hub)
├── src/hooks/useAuth.ts
├── src/pages/Login.tsx
├── src/pages/SignUp.tsx
├── src/pages/ResetPassword.tsx
├── src/components/auth/LoginForm.tsx
├── src/components/auth/SignupForm.tsx
└── src/components/auth/EnhancedSignupForm.tsx

Free Scan System:
├── src/pages/FreeScan.tsx
└── supabase/functions/ai-free-scan/index.ts

Database Layer:
├── src/lib/supabase.ts (Client initialization)
├── src/lib/database/queries.ts
└── supabase/migrations/ (Schema & triggers)

Session Management:
├── src/lib/sessionTimeout.ts
└── src/lib/stateSync.ts

Error Handling:
├── src/lib/errorMonitoring.ts (Sentry integration)
├── src/lib/errorLogging.ts (Local logging)
└── src/lib/logger.ts
```

### Dependency Map
```
App.tsx
├── AuthContext
│   ├── Supabase Client
│   ├── Error Monitoring
│   └── Session Manager
├── Pages (Login, SignUp, FreeScan)
│   ├── Auth Hooks
│   ├── Forms
│   ├── Validators
│   └── Error Handlers
└── Protected Routes
    └── Dashboard & Other Pages
```

---

## Authentication Flow Deep Dive

### 1. Signup Flow Analysis

#### 1.1 Form Submission Path
```
SignUp.tsx Component
  ↓ User fills form
  ↓ Validation (auth.ts schema)
  ↓ Form submission handler
  ↓ AuthContext.signUp() called
  ↓ Supabase.auth.signUp()
  ↓ handle_new_user() trigger (DB)
  ↓ User profile created
  ↓ Redirect to dashboard/onboarding
```

#### 1.2 Validation Rules Checklist

**Email Validation:**
- [ ] Must match pattern: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- [ ] Cannot be empty
- [ ] Trim whitespace
- [ ] Case-insensitive comparison (lowercase for storage)
- [ ] Check for duplicate in database

**Password Validation:**
- [ ] Minimum 12 characters
- [ ] Must contain uppercase letter
- [ ] Must contain lowercase letter
- [ ] Must contain number
- [ ] Must contain special character (!@#$%^&*)
- [ ] Confirm password matches
- [ ] Cannot be same as email
- [ ] No common patterns (password, 123456, qwerty)

**Truck Name Validation:**
- [ ] Required field
- [ ] Minimum 2 characters
- [ ] Maximum 100 characters
- [ ] No special characters (alphanumeric, spaces, hyphens only)
- [ ] Trim whitespace

**Phone Validation (Optional):**
- [ ] Valid phone format (US)
- [ ] Optional field
- [ ] Normalized format storage

#### 1.3 Error Scenarios

**Test Cases:**

1. **Empty Fields**
   ```
   All fields empty → Should show "required field" errors
   Expected: Form not submitted, error messages visible
   Actual: ?
   ```

2. **Invalid Email Format**
   ```
   Test emails:
   - "notanemail" → Should error
   - "missing@domain" → Should error
   - "@nodomain.com" → Should error
   - "spaces in@email.com" → Should error
   - "valid@domain.com" → Should pass
   Expected: Validation feedback on each
   Actual: ?
   ```

3. **Weak Password**
   ```
   Test passwords:
   - "password" → Missing uppercase, number, special
   - "Pass123" → Missing special character
   - "Pass!@#" → Missing number
   Expected: Strength meter shows warning
   Actual: ?
   ```

4. **Duplicate Email**
   ```
   Register: test@example.com → Success
   Re-register: test@example.com → Error: "Email already exists"
   Expected: Duplicate error shown
   Actual: ?
   ```

5. **Network Error During Signup**
   ```
   Simulate network failure during POST
   Expected: Error message, form retained, retry button
   Actual: ?
   ```

6. **Server Error (500, 503)**
   ```
   Expected: Friendly error message, no data loss
   Actual: ?
   ```

### 2. Login Flow Analysis

#### 2.1 Form Submission Path
```
Login.tsx Component
  ↓ User enters email & password
  ↓ Validation
  ↓ AuthContext.signIn() called
  ↓ Supabase.auth.signInWithPassword()
  ↓ Session created
  ↓ Profile loaded (AuthContext)
  ↓ Redirect to dashboard
```

#### 2.2 Session Handling

**Session Initialization (AuthContext.tsx:28-34)**
```typescript
// Current implementation
const [loading, setLoading] = useState(true);

useEffect(() => {
  const timeout = setTimeout(() => setLoading(false), 5000);

  supabase.auth.getSession().then(({ data: { session } }) => {
    setUser(session?.user ?? null);
    if (session?.user) {
      loadProfile(session.user.id);
    }
  });

  // ... subscription setup
}, []);
```

**Issues Found:**
- [ ] 5-second hardcoded timeout could cause "infinite loading"
- [ ] No exponential backoff on retries
- [ ] getSession() could take longer than 5s
- [ ] Profile loading happens after state update (race condition)

#### 2.3 Login Error Cases

1. **Invalid Credentials**
   ```
   Email: valid@example.com
   Password: WrongPassword123!
   Expected: Error message "Invalid login credentials"
   Actual: ?
   ```

2. **Account Not Found**
   ```
   Email: nonexistent@example.com
   Password: AnyPassword123!
   Expected: Generic error (security best practice)
   Actual: ?
   ```

3. **Account Locked** (if implemented)
   ```
   Multiple failed attempts
   Expected: Account locked message, recovery email sent
   Actual: ?
   ```

4. **Session Already Active**
   ```
   Login while already logged in
   Expected: Redirect to dashboard
   Actual: ?
   ```

### 3. Session Persistence & Timeout

#### 3.1 Session Storage
```typescript
// How sessions are persisted
localStorage → Session token stored by Supabase
On page reload → getSession() retrieves from storage
On redirect → Check session before rendering protected route
```

**Checklist:**
- [ ] Session persists after page reload
- [ ] Session cleared on logout
- [ ] Session cleared on tab close (if configured)
- [ ] Multiple tab sync working
- [ ] Session expiration respected

#### 3.2 Session Timeout (30 minutes default)

**Test Scenario:**
```
1. Login to dashboard
2. Wait 30 minutes with no activity
3. Try to interact with page
Expected: Session timeout warning, logout button
Actual: ?
```

---

## Free Scan Flow Deep Dive

### 1. Free Scan Submission Path

```
FreeScan.tsx Component
  ↓ User enters email
  ↓ User uploads 3 images (menu, interior, exterior)
  ↓ Validation:
    - Email format valid
    - All 3 images uploaded
    - Image size < 5MB (if enforced)
  ↓ Upload to Supabase storage (/images bucket)
  ↓ Call ai-free-scan edge function
  ↓ Edge function validation & analysis
  ↓ Save to free_scans table
  ↓ Display templated report
```

### 2. Image Upload Validation

**Image Requirements Checklist:**
- [ ] File type validation (JPG, PNG)
- [ ] File size < 5MB
- [ ] Image dimensions (min 100x100, max 4000x4000)
- [ ] 3 unique images required (menu, interior, exterior)
- [ ] Images uploaded in correct sequence
- [ ] Upload progress indication
- [ ] Cancel/retry functionality

### 3. Rate Limiting

**Current Implementation:**
```sql
-- check_free_scan_rate_limit() function
Max 3 free scans per email per 24 hours
Older records deleted after 30 days
```

**Test Cases:**

1. **First Scan (Should Pass)**
   ```
   Email: test@example.com
   Expected: Scan processed successfully
   Actual: ?
   ```

2. **Second Scan Same Email (Should Pass)**
   ```
   Same email, different images
   Expected: Scan processed successfully
   Actual: ?
   ```

3. **Fourth Scan Same Email (Should Fail)**
   ```
   Same email, 4th attempt in 24h
   Expected: Error "Daily scan limit reached"
   Actual: ?
   ```

4. **New Email (Should Pass)**
   ```
   Different email, 1st scan
   Expected: Scan processed
   Actual: ?
   ```

5. **24 Hour Reset (Should Pass)**
   ```
   Same email, after 24h
   Expected: Scan counter reset, can scan again
   Actual: ?
   ```

### 4. Report Generation

**Expected Report Structure:**
```json
{
  "menuItems": [...],
  "pricing": {...},
  "location": {...},
  "opportunity": {...}
}
```

**Validation:**
- [ ] Menu items extracted correctly
- [ ] Pricing analyzed
- [ ] Location identified
- [ ] Opportunity scoring calculated
- [ ] Report displays in UI
- [ ] Print functionality works
- [ ] PDF export generates

### 5. Error Scenarios

1. **Invalid Email**
   ```
   Email: invalidemail
   Expected: Validation error before images needed
   Actual: ?
   ```

2. **Missing Images**
   ```
   Email: valid@example.com
   Images: Only 2 of 3 uploaded
   Expected: Error "All 3 images required"
   Actual: ?
   ```

3. **Corrupted Image**
   ```
   Upload: Non-image file with .jpg extension
   Expected: Error "Invalid image"
   Actual: ?
   ```

4. **Upload Timeout**
   ```
   Simulate slow network during upload
   Expected: Timeout error, retry option
   Actual: ?
   ```

5. **Edge Function Failure**
   ```
   Edge function returns 500 error
   Expected: Friendly error message, no partial save
   Actual: ?
   ```

---

## Database Validation

### 1. User Profiles Table

**Schema:**
```sql
CREATE TABLE user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id),
  email text UNIQUE NOT NULL,
  truck_name text,
  phone_number text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

**Validation Checklist:**
- [ ] Profile created on user signup
- [ ] Profile accessible only by owning user (RLS)
- [ ] Email matches auth.users email
- [ ] Truck name persists correctly
- [ ] Phone number format preserved
- [ ] Timestamps accurate
- [ ] Updated_at changes when profile modified
- [ ] Profile deletion cascades properly

### 2. Free Scans Table

**Schema:**
```sql
CREATE TABLE free_scans (
  id uuid PRIMARY KEY,
  email text NOT NULL,
  menu_image_url text,
  interior_image_url text,
  exterior_image_url text,
  report_data jsonb,
  ip_address text,
  created_at timestamptz DEFAULT now()
);
```

**Validation Checklist:**
- [ ] Record created on scan submission
- [ ] Email stored correctly
- [ ] Image URLs point to valid storage
- [ ] Report data JSON valid format
- [ ] IP address captured for rate limiting
- [ ] Created_at timestamp accurate
- [ ] Record deleted after 30 days
- [ ] Rate limit query works correctly

### 3. Trigger Validation

**Trigger: handle_new_user()**
```sql
-- Fires: ON INSERT on auth.users
-- Action: Creates user_profiles entry
-- Timing: BEFORE or AFTER?
-- Error Handling: ON CONFLICT DO NOTHING?
```

**Test:**
```
1. Register new user via Supabase Auth
2. Verify user_profiles entry created immediately
3. Verify data consistency
Expected: Profile exists within 1 second
Actual: ?
```

### 4. RLS (Row Level Security) Policies

**user_profiles Policies:**
- [ ] SELECT: Users can read own profile only
- [ ] INSERT: Users can create own profile (should be via trigger)
- [ ] UPDATE: Users can update own profile only
- [ ] DELETE: Users can delete own profile

**free_scans Policies:**
- [ ] SELECT: Anonymous can read by email match
- [ ] INSERT: Anonymous can insert
- [ ] UPDATE: Not allowed
- [ ] DELETE: Not allowed

**Test:**
```
1. Create user A, B
2. User A tries to read User B profile
Expected: No data returned
Actual: ?

3. Anonymous user tries to insert free scan
Expected: Success if email validation passes
Actual: ?
```

---

## Security Checklist

### 1. Authentication Security

- [ ] Passwords hashed using bcrypt or similar
- [ ] No passwords stored in logs
- [ ] No passwords in network requests (HTTPS only)
- [ ] Session tokens secure (HttpOnly, SameSite)
- [ ] Password reset tokens have expiration
- [ ] Brute force protection (rate limiting)
- [ ] Account lockout after N failed attempts

**Test:**
```bash
# Check password in network request
1. Open DevTools Network tab
2. Login with test@example.com / TestPass123!@#
3. Search network requests for password
Expected: No plain text passwords found
Actual: ?
```

### 2. Data Protection

- [ ] Personal data encrypted at rest (Supabase encryption)
- [ ] Data in transit encrypted (HTTPS)
- [ ] Phone numbers handled securely
- [ ] Free scan images in private storage bucket
- [ ] Image URLs expire after certain time

### 3. XSS Prevention

- [ ] User input sanitized
- [ ] React auto-escapes by default
- [ ] No dangerouslySetInnerHTML used
- [ ] Form validation on frontend & backend

**Test:**
```
1. Try to enter XSS payload in email:
   <img src=x onerror="alert('XSS')">
Expected: Treated as invalid email, not executed
Actual: ?
```

### 4. CSRF Protection

- [ ] CSRF tokens on forms (if POST to external)
- [ ] SameSite cookies enforced
- [ ] Origin headers validated

### 5. SQL Injection Prevention

- [ ] Parameterized queries used
- [ ] No raw SQL concatenation
- [ ] Supabase prepared statements

**Test:**
```
1. Try to enter SQL in email field:
   test@example.com'; DROP TABLE users; --
Expected: Treated as literal string, error
Actual: ?
```

### 6. API Security

- [ ] Rate limiting on edge functions
- [ ] Input validation on backend
- [ ] Error messages don't leak internal details
- [ ] No debug info in production

---

## Performance Benchmarks

### Load Time Requirements

| Page | Target | Acceptable | Warning |
|------|--------|-----------|---------|
| Signup | < 2s | < 3s | > 3s |
| Login | < 2s | < 3s | > 3s |
| Free Scan | < 2.5s | < 4s | > 4s |
| Dashboard | < 3s | < 5s | > 5s |
| Image Upload | < 2s | < 5s | > 5s |

**Test:**
```bash
# Run performance tests
npm run test:performance

# Check specific metrics
npm run test:vitals:quick
```

### Core Web Vitals

- [ ] LCP (Largest Contentful Paint) < 2.5s
- [ ] FID (First Input Delay) < 100ms
- [ ] CLS (Cumulative Layout Shift) < 0.1

### Bundle Size

- [ ] Main bundle < 300KB (gzipped)
- [ ] Auth chunk < 50KB (gzipped)
- [ ] Free scan chunk < 100KB (gzipped)

**Check:**
```bash
npm run analyze:cli
```

### Database Query Performance

- [ ] User profile load < 200ms
- [ ] Free scan rate check < 100ms
- [ ] Image upload < 2s (includes network)

---

## Error Recovery Testing

### 1. Network Failure Scenarios

**Test 1: Offline During Signup**
```
1. Open signup form
2. Go offline (DevTools > Network > Offline)
3. Fill form and submit
4. Come back online
Expected: Error message, retry button, form preserved
Actual: ?
```

**Test 2: Network Timeout During Login**
```
1. Slow 3G throttling (DevTools)
2. Login with valid credentials
3. Should timeout after ~30 seconds
Expected: Timeout error, retry option
Actual: ?
```

**Test 3: Network Error During Free Scan**
```
1. Start free scan
2. Lose network after 2 images uploaded
3. Reconnect
Expected: Resume upload or restart, no data loss
Actual: ?
```

### 2. Application Error Scenarios

**Test 1: Database Connection Error**
```
Expected: User sees "Database connection error, retrying..."
Actual: ?
```

**Test 2: Edge Function Timeout**
```
Expected: "Free scan taking longer than expected"
Actual: ?
```

**Test 3: Storage Upload Error**
```
Expected: "Image upload failed, please try again"
Actual: ?
```

### 3. Browser Errors

**Test 1: JavaScript Error in Component**
```
Expected: Error boundary catches, shows fallback UI
Actual: ?
```

**Test 2: LocalStorage Quota Exceeded**
```
Expected: Graceful degradation, functionality preserved
Actual: ?
```

**Test 3: Cookies Disabled**
```
Expected: Session still works (localStorage fallback)
Actual: ?
```

---

## Integration Point Analysis

### 1. Auth → Dashboard Flow

```
Signup Form
  ↓ Submit
  ↓ AuthContext.signUp()
  ↓ Redirect to onboarding/dashboard
  ↓ Protected route checks auth
  ↓ Load user data
  ↓ Render dashboard
```

**Test Cases:**
- [ ] Redirect happens correctly
- [ ] User data loads before render
- [ ] No flash of login page
- [ ] Profile info displays
- [ ] Navigation works

### 2. Auth → Free Scan Flow

```
Not logged in
  ↓ Visit /free-scan
  ↓ Free scan form loads without auth
  ↓ Submit scan with email
  ↓ Redirect to results
  ↓ Can upgrade to premium
```

**Test Cases:**
- [ ] Free scan accessible without login
- [ ] Email validation works
- [ ] Images upload correctly
- [ ] Report displays
- [ ] Upgrade CTA functional

### 3. Login → Dashboard → Logout

```
Login
  ↓ Session created
  ↓ Redirect to dashboard
  ↓ User interacts with page
  ↓ Click logout
  ↓ Session destroyed
  ↓ Redirect to login/home
```

**Test Cases:**
- [ ] All steps complete
- [ ] No data loss
- [ ] No infinite loops
- [ ] No console errors

### 4. Multiple Tab Sync

```
Tab A: Login → logged in
Tab B: Refresh → should be logged in
Tab A: Logout → logged out
Tab B: Refresh → should be logged out
```

**Test:**
```bash
# Open 2 browser windows/tabs
# Login in Tab A
# Refresh Tab B
Expected: Both logged in
# Logout in Tab A
# Refresh Tab B
Expected: Both logged out
```

---

## Known Issues & Fixes

### Issue 1: 5-Second Loading Timeout

**Location:** `src/contexts/AuthContext.tsx:28-34`

**Problem:**
```typescript
const timeout = setTimeout(() => setLoading(false), 5000);
```

If `getSession()` takes > 5 seconds, loading state becomes false before session is ready.

**Impact:** User sees app as loaded when it might not be ready

**Fix:**
```typescript
const [loading, setLoading] = useState(true);

useEffect(() => {
  (async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);

      if (session?.user) {
        await loadProfile(session.user.id);
      }
    } catch (err) {
      console.error('Auth init error:', err);
    } finally {
      setLoading(false); // Only set to false AFTER getSession completes
    }
  })();
}, []);
```

### Issue 2: Race Condition in Profile Loading

**Location:** `src/contexts/AuthContext.tsx`

**Problem:**
Profile loading happens asynchronously but component renders before profile is ready.

**Fix:** Wait for profile before redirecting

```typescript
const handleSignUp = async () => {
  await signUp(email, password, truckName, phone);
  // Wait for profile to be loaded before redirect
  await new Promise(resolve => setTimeout(resolve, 500));
  navigate('/dashboard');
};
```

### Issue 3: Missing Phone Number Validation

**Location:** `src/pages/SignUp.tsx`

**Problem:**
Phone field accepts any string without validation.

**Fix:**
```typescript
// Add to auth.ts validation
phoneNumber: z.string().optional().refine(
  (val) => !val || /^\d{3}-?\d{3}-?\d{4}$/.test(val),
  "Invalid phone number format"
)
```

### Issue 4: Weak Error Messages

**Location:** Free scan edge function

**Problem:**
Error messages don't distinguish between different failure types.

**Fix:**
```typescript
return {
  success: false,
  error: 'rate_limit_exceeded', // Instead of just "error"
  message: 'You have exceeded the 3 free scans per day limit'
}
```

### Issue 5: No Retry Logic on Transient Errors

**Location:** Network-related operations

**Problem:**
Network failures aren't retried; user must manually retry.

**Fix:** Add exponential backoff retry logic

```typescript
async function withRetry(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === maxRetries - 1) throw err;
      await new Promise(resolve =>
        setTimeout(resolve, Math.pow(2, i) * 1000)
      );
    }
  }
}
```

---

## Test Execution Checklist

Run tests in this order:

- [ ] Unit tests: `npm run test`
- [ ] Integration tests: `npm run test:e2e -- --grep "integration"`
- [ ] Auth tests: `npm run test:auth`
- [ ] Error handling: `npm run test:errors`
- [ ] Performance: `npm run test:vitals:quick`
- [ ] Full suite: `npm run test:e2e`
- [ ] NASA audit: `npm run test:e2e -- comprehensive-nasa-audit.spec.ts`

---

## Debugging Commands

```bash
# View detailed logs
DEBUG=* npm run dev

# Run specific test with output
npm run test:e2e -- tests/e2e/auth.spec.ts --headed

# Generate Playwright trace for debugging
npm run test:e2e -- --trace on

# Check database state
psql $SUPABASE_DB_URL -c "SELECT * FROM user_profiles LIMIT 5;"

# Monitor Supabase logs
supabase functions list
supabase logs --filter="error"

# Check browser console
# Open DevTools (F12) → Console tab → Watch for errors
```

---

## Next Steps

1. **Run the comprehensive NASA audit**: `npm run test:e2e -- comprehensive-nasa-audit.spec.ts`
2. **Review failures** and cross-reference with this guide
3. **Fix identified issues** using the fixes provided above
4. **Re-run tests** until 95%+ pass rate
5. **Performance audit**: `npm run perf:audit`
6. **Security audit**: `npm audit`

---

## Support Matrix

| Component | Status | Last Verified | Issues |
|-----------|--------|---------------|--------|
| Signup Form | ? | ? | [See Issues section] |
| Login Form | ? | ? | [See Issues section] |
| Free Scan | ? | ? | [See Issues section] |
| Profile Creation | ? | ? | [See Issues section] |
| Rate Limiting | ? | ? | [See Issues section] |
| Error Handling | ? | ? | [See Issues section] |
| Performance | ? | ? | [See Issues section] |

---

**Last Updated:** February 10, 2026
**Version:** 1.0.0 NASA Grade Audit
