# Password Reset Functionality - Diagnosis & Fix

## CRITICAL ISSUE IDENTIFIED

**Problem:** The password reset flow is incomplete. The app always shows the "request reset" form, even when the user clicks the reset link from their email.

## Root Cause

When Supabase sends a password reset email, the link includes a recovery token in the URL hash:
```
https://on1on.live/reset-password#access_token=...&type=recovery&...
```

The app is not detecting this recovery token and switching to "update password" mode.

## Current Broken Flow

1. ✅ User clicks "Forgot Password"
2. ✅ User enters email
3. ✅ Supabase `resetPasswordForEmail()` called correctly
4. ⚠️ Email sending depends on Supabase email configuration (needs verification)
5. ❌ When user clicks link in email, app shows "request reset" form instead of "update password" form
6. ❌ User cannot set new password

## Fix Required

### Fix 1: Detect Recovery Token in URL

**File:** `src/App.tsx`

The app needs to:
1. Check URL hash for `type=recovery` parameter
2. If present, render `<ResetPassword mode="update" />`
3. If not present, render `<ResetPassword mode="request" />`

**Current Code (Line 434-441):**
```typescript
if (appState.view === 'reset-password') {
  return <ResetPassword
    onNavigateToLogin={() => {
      window.history.pushState({}, '', '/login');
      setAppState({ view: 'login' });
    }}
    mode="request"
  />;
}
```

**Fixed Code:**
```typescript
if (appState.view === 'reset-password') {
  // Check if this is a password recovery link (has token in hash)
  const hashParams = new URLSearchParams(window.location.hash.substring(1));
  const isRecoveryFlow = hashParams.get('type') === 'recovery';

  return <ResetPassword
    onNavigateToLogin={() => {
      window.history.pushState({}, '', '/login');
      setAppState({ view: 'login' });
    }}
    mode={isRecoveryFlow ? "update" : "request"}
  />;
}
```

### Fix 2: Verify Supabase Email Configuration

**Check Supabase Dashboard:**
1. Go to Authentication → Email Templates
2. Verify "Reset Password" template exists
3. Check redirect URL is set to: `{{ .SiteURL }}/reset-password`
4. Verify email provider is configured (Resend, SendGrid, or Supabase built-in)

**Required Environment Variables:**
```bash
# Already in .env - verify these exist
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### Fix 3: Handle Recovery Session

The `ResetPassword` component should also handle the recovery session better.

**File:** `src/contexts/AuthContext.tsx`

Add better error logging:
```typescript
const resetPassword = async (email: string) => {
  try {
    console.log('Sending password reset email to:', email);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      console.error('Password reset error:', error);
      throw error;
    }

    console.log('Password reset email sent successfully');
    return { error: null };
  } catch (error) {
    console.error('Password reset failed:', error);
    return { error: error as Error };
  }
};

const updatePassword = async (newPassword: string) => {
  try {
    console.log('Updating password...');
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      console.error('Password update error:', error);
      throw error;
    }

    console.log('Password updated successfully');
    return { error: null };
  } catch (error) {
    console.error('Password update failed:', error);
    return { error: error as Error };
  }
};
```

## Testing Checklist

Once fixes are applied, test:

- [ ] User can request password reset
- [ ] Email arrives within 60 seconds
- [ ] Reset link in email is valid
- [ ] Clicking reset link shows "Set New Password" form (not "Reset Password" form)
- [ ] New password validates correctly (min 8 chars)
- [ ] Password updates successfully
- [ ] User can log in with new password
- [ ] Old password no longer works
- [ ] Reset link expires after 1 hour (Supabase default)
- [ ] Used reset link cannot be reused
- [ ] Error messages are clear and helpful

## Supabase Dashboard Checklist

### 1. Email Service Configuration

Go to: **Project Settings → Authentication**

- [ ] Email provider configured (built-in, Resend, or SendGrid)
- [ ] "Enable email confirmations" can be OFF (for faster testing)
- [ ] "Secure email change" enabled (recommended)

### 2. Email Templates

Go to: **Authentication → Email Templates**

- [ ] "Reset Password" template enabled
- [ ] Template redirect URL: `{{ .SiteURL }}/reset-password`
- [ ] Template looks professional
- [ ] Test email delivery

### 3. URL Configuration

Go to: **Project Settings → Authentication → URL Configuration**

- [ ] Site URL: `https://on1on.live` (production)
- [ ] Redirect URLs whitelist includes: `https://on1on.live/reset-password`

## Expected User Flow (After Fix)

1. User goes to login page
2. Clicks "Forgot Password?"
3. Enters email address
4. Clicks "Send Reset Link"
5. Sees success message: "Check Your Email"
6. Receives email within 60 seconds
7. Clicks "Reset Password" link in email
8. Redirected to `/reset-password#access_token=...&type=recovery`
9. App detects recovery token
10. Shows "Set New Password" form (NOT "Reset Password" form)
11. User enters new password twice
12. Clicks "Update Password"
13. Sees "Password Updated" success message
14. Automatically redirected to login after 2 seconds
15. Can log in with new password
16. Old password no longer works

## Monitoring & Debugging

Add console logging to track the flow:

```typescript
// In App.tsx
useEffect(() => {
  const handleHashChange = () => {
    const hash = window.location.hash;
    if (hash.includes('type=recovery')) {
      console.log('🔐 Password recovery flow detected');
      console.log('Hash:', hash);
    }
  };

  window.addEventListener('hashchange', handleHashChange);
  handleHashChange(); // Check on mount

  return () => window.removeEventListener('hashchange', handleHashChange);
}, []);
```

## Common Issues & Solutions

### Issue: "Email not received"
**Solution:**
- Check spam folder
- Verify email provider configured in Supabase
- Check Supabase logs for email send errors
- Test with a different email address

### Issue: "Reset link shows request form"
**Solution:**
- This is THE BUG we're fixing
- Apply Fix 1 above

### Issue: "Password update fails"
**Solution:**
- Check password meets requirements (min 8 chars)
- Check Supabase session is valid
- Check recovery token hasn't expired (1 hour default)

### Issue: "Reset link already used"
**Solution:**
- Expected behavior - tokens are single-use
- User must request new reset link

## Priority: CRITICAL

This is a deploy blocker. Password reset is a fundamental authentication feature that must work perfectly.

## Status: READY TO FIX

All diagnosis complete. Code fixes identified. Ready for implementation.
