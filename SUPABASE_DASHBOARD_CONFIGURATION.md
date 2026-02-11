# Supabase Dashboard Configuration Required

This document outlines manual configuration steps that must be completed in the Supabase Dashboard.

## 1. Auth DB Connection Strategy (Required)

**Issue:** Auth server is configured to use a fixed number (10) of connections. This prevents automatic scaling with instance size increases.

**Solution:**
1. Go to **Supabase Dashboard**
2. Navigate to **Database** → **Settings**
3. Find the **Auth DB Connections** setting
4. Change from **Fixed Number** to **Percentage-based allocation**
5. Recommended: Set to **10-15%** of total connections
6. Click **Save**

**Impact:** This allows Auth to scale automatically with your database instance size.

---

## 2. Leaked Password Protection (Required)

**Issue:** HaveIBeenPwned (HIBP) password breach checking is currently disabled.

**Solution:**
1. Go to **Supabase Dashboard**
2. Navigate to **Authentication** → **Providers**
3. Click on **Email** provider
4. Scroll to **Security Settings**
5. Enable **"Check passwords against HaveIBeenPwned database"**
6. Click **Save**

**Impact:** Prevents users from setting passwords that have been exposed in data breaches, significantly improving account security.

---

## Security Improvements Applied (via Migration)

The following have been automatically fixed via database migration:

### Performance Fixes (35 indexes added)
- Added indexes for all foreign key columns
- Significantly improves JOIN performance
- Faster foreign key constraint checking

### Database Optimization (16 indexes removed)
- Removed unused indexes
- Reduces storage overhead
- Improves write performance

### Critical Security Fixes (7 functions secured)
- Fixed search_path vulnerability in all database functions
- Prevents SQL injection via search_path manipulation
- Functions now use fully qualified table names

---

## Verification Steps

After completing the manual configuration:

1. **Verify Auth Connection Strategy:**
   ```sql
   SHOW supabase_auth.max_pool_size;
   ```
   Should return a percentage-based value

2. **Verify Password Protection:**
   - Try to create a test account with password "password123"
   - Should be rejected with HIBP warning

3. **Verify Function Security:**
   ```sql
   SELECT
     proname,
     prosecdef,
     proconfig
   FROM pg_proc
   WHERE proname LIKE '%competitive%' OR proname LIKE '%autopilot%';
   ```
   All should show `search_path` in proconfig

---

## Timeline

- **Priority:** HIGH
- **Estimated Time:** 5 minutes
- **Downtime:** None required

Complete these steps at your earliest convenience to ensure maximum security and performance.
