# Required Security Configuration

## ✅ Completed
- **Removed 58 unused database indexes** - Applied via migration
  - Improves write performance (INSERT/UPDATE/DELETE)
  - Reduces storage costs
  - No impact on query performance (indexes weren't being used)

## 🔧 Manual Configuration Required

The following security settings must be configured in the Supabase Dashboard:

### 1. Enable Leaked Password Protection

**What:** Prevent users from using compromised passwords by checking against HaveIBeenPwned.org

**Impact:** High - Critical security feature to prevent account takeovers

**Steps:**
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Authentication** → **Policies**
4. Find **Password Requirements** section
5. Enable **"Check against HaveIBeenPwned"**
6. Click **Save**

**Why this matters:**
- Over 600 million passwords have been exposed in data breaches
- Users often reuse passwords across multiple sites
- This prevents attackers from using known compromised passwords

### 2. Update Auth DB Connection Strategy

**What:** Switch from fixed connection count to percentage-based allocation

**Current Setting:** Fixed at 10 connections
**Recommended:** Use percentage-based allocation

**Impact:** Medium - Allows Auth to scale properly with database upgrades

**Steps:**
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Database** → **Connection Pooling**
4. Find **Auth Server Connection Pool**
5. Change from **"Fixed"** to **"Percentage"**
6. Set to **15%** (recommended starting point)
7. Click **Save**

**Why this matters:**
- Fixed connection count doesn't scale when you upgrade database instance
- Percentage-based allocation automatically scales with database size
- Prevents Auth bottlenecks during traffic spikes

## Verification

After making these changes:

1. **Password Protection:**
   ```bash
   # Test with a known compromised password
   # Should fail with error about compromised password
   ```

2. **Connection Strategy:**
   - Check dashboard shows "Percentage" mode
   - Monitor Auth response times during peak traffic

## Support

If you need help with these configurations:
- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Supabase Support](https://supabase.com/support)
