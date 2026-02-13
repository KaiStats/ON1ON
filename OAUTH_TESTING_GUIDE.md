# OAuth Testing Guide - Complete End-to-End Testing Checklist

**Last Updated:** December 30, 2024
**Estimated Time:** 30 minutes
**Prerequisites:** Google OAuth configured in Supabase Dashboard

---

## Pre-Test Setup Verification

### 1. Verify Environment Variables (2 min)
- [ ] `VITE_SUPABASE_URL` is set in `.env`
- [ ] `VITE_SUPABASE_ANON_KEY` is set in `.env`
- [ ] Application is running locally or deployed

### 2. Verify Supabase Configuration (5 min)
- [ ] Navigate to Supabase Dashboard → Authentication → Providers
- [ ] Google provider is enabled
- [ ] Google Client ID is configured
- [ ] Google Client Secret is configured
- [ ] Authorized redirect URLs include your app URL + `/dashboard`
  - Example: `http://localhost:5173/dashboard` (local)
  - Example: `https://on1on.live/dashboard` (production)

---

## Test 1: Google Sign-Up Flow (8 min)

### Steps:
1. **Open Application**
   - [ ] Navigate to `/signup` page
   - [ ] Verify "Continue with Google" button is visible
   - [ ] Button displays Google icon and appropriate styling

2. **Initiate OAuth Flow**
   - [ ] Click "Continue with Google" button
   - [ ] Should redirect to Google OAuth consent screen
   - [ ] Google consent screen shows correct app name and permissions

3. **Grant Permissions**
   - [ ] Select a Google account that has NOT been used before
   - [ ] Grant requested permissions (email, profile)
   - [ ] Should redirect back to your app

4. **Verify Redirect & Account Creation**
   - [ ] Should redirect to `/dashboard`
   - [ ] Should be automatically logged in
   - [ ] User profile should be visible in dashboard

5. **Verify Database Records**
   Open Supabase Dashboard → Database → Table Editor:

   - [ ] **auth.users table:**
     - New user record exists
     - Email matches Google account
     - `provider` field shows "google"

   - [ ] **user_profiles table:**
     - New profile record exists with same ID
     - Email matches
     - `created_at` timestamp is recent
     - Name populated from Google (if available)

6. **Check Browser Developer Console**
   - [ ] No JavaScript errors
   - [ ] Auth state change events logged (if dev mode)
   - [ ] Profile loaded successfully

### Expected Results:
✅ New user account created
✅ Redirected to dashboard
✅ User automatically logged in
✅ Profile data populated
✅ No errors in console

### If This Fails:
- Check redirect URL configuration in Google Cloud Console
- Verify Supabase Auth settings
- Check browser console for specific errors
- Review `GOOGLE_OAUTH_AUDIT_REPORT.md` section 2

---

## Test 2: Google Sign-In Flow (5 min)

### Steps:
1. **Sign Out First**
   - [ ] Navigate to Settings
   - [ ] Click "Sign Out"
   - [ ] Verify redirected to landing/login page

2. **Open Login Page**
   - [ ] Navigate to `/login` page
   - [ ] Verify "Continue with Google" button is visible

3. **Initiate Sign-In**
   - [ ] Click "Continue with Google" button
   - [ ] Google may show account selection screen
   - [ ] Select the same Google account used in Test 1

4. **Verify Auto Sign-In**
   - [ ] Should redirect to `/dashboard` automatically
   - [ ] No additional consent screen (already granted)
   - [ ] User data should be immediately available

5. **Verify Session Persistence**
   - [ ] Refresh the page (F5)
   - [ ] Should remain logged in
   - [ ] Dashboard should load without redirecting to login

### Expected Results:
✅ Successfully signed in with existing Google account
✅ No new user profile created (uses existing)
✅ Session persists across page refreshes
✅ Smooth redirect to dashboard

### If This Fails:
- Clear browser cookies and try again
- Check for session storage issues
- Verify auth state management in AuthContext
- Review browser console errors

---

## Test 3: Profile Creation & Data (5 min)

### Steps:
1. **Check Profile Data**
   - [ ] Navigate to Settings → Profile tab
   - [ ] Verify email is displayed (from Google)
   - [ ] Verify name is populated (if Google provided it)
   - [ ] Email field should be disabled (cannot be changed)

2. **Update Profile**
   - [ ] Add/update "Food Truck Name" field
   - [ ] Add/update "Phone Number" field
   - [ ] Click "Save Changes"
   - [ ] Should show success message

3. **Verify Profile Persistence**
   - [ ] Refresh the page
   - [ ] Verify changes were saved
   - [ ] Navigate away and back to Settings
   - [ ] Data should still be there

4. **Check Database**
   In Supabase Dashboard → user_profiles table:
   - [ ] `truck_name` updated
   - [ ] `phone_number` updated
   - [ ] `updated_at` timestamp changed

### Expected Results:
✅ Profile data loads correctly from Google OAuth
✅ Additional fields can be updated
✅ Changes persist across sessions
✅ Database records updated correctly

---

## Test 4: Account Deletion (10 min)

### Steps:
1. **Navigate to Deletion**
   - [ ] Go to Settings → Data & Privacy tab
   - [ ] Scroll to "Delete Account" section
   - [ ] Button should be styled in red (danger zone)

2. **Initiate Deletion**
   - [ ] Click "Delete My Account" button
   - [ ] First confirmation dialog appears
   - [ ] Click "OK" to confirm

3. **Double Confirmation**
   - [ ] Second confirmation dialog appears
   - [ ] Mentions permanent deletion and data loss
   - [ ] Click "OK" to confirm

4. **Optional Feedback**
   - [ ] Prompt for deletion reason appears
   - [ ] Enter optional feedback (or leave blank)
   - [ ] Click "OK"

5. **Deletion Process**
   - [ ] Loading indicator should appear
   - [ ] Wait for process to complete (5-10 seconds)
   - [ ] Success message: "Your account has been successfully deleted"
   - [ ] Automatically signed out
   - [ ] Redirected to homepage

6. **Verify Complete Deletion**

   **In Supabase Dashboard → Database:**

   - [ ] **auth.users table:**
     - User record should be GONE

   - [ ] **user_profiles table:**
     - Profile record should be GONE

   - [ ] **account_deletion_audit table:**
     - New audit record exists
     - Contains user email
     - Contains deletion timestamp
     - Contains deletion reason (if provided)

   - [ ] **Check all other tables:**
     - [ ] revenue_scans - no records for this user
     - [ ] permit_predictions - no records
     - [ ] demo_bookings - no records
     - [ ] referrals - no records
     - [ ] user_success_metrics - no records
     - [ ] user_notifications - no records

7. **Attempt to Sign In Again**
   - [ ] Try to sign in with the same Google account
   - [ ] Should be treated as NEW user signup
   - [ ] New user ID will be assigned
   - [ ] Fresh profile will be created

### Expected Results:
✅ Account deletion completes successfully
✅ All user data removed from database
✅ Audit log entry created
✅ User automatically signed out
✅ Can sign up again as new user

### If This Fails:
- Check browser console for API errors
- Verify edge function `delete-account` is deployed
- Check Supabase Functions logs for errors
- Ensure Service Role Key is properly configured
- Review database migration for `delete_user_account()` function

---

## Test 5: Edge Cases (Optional - 5 min)

### Test OAuth Errors:
- [ ] Try clicking Google OAuth while offline
- [ ] Cancel OAuth consent screen mid-flow
- [ ] Verify appropriate error messages shown

### Test Multiple Sessions:
- [ ] Open app in two different browsers
- [ ] Sign in with same Google account in both
- [ ] Verify both sessions work correctly
- [ ] Sign out in one browser
- [ ] Other browser should remain signed in

### Test Permissions:
- [ ] Sign up with Google
- [ ] Go to Google Account settings
- [ ] Revoke app permissions
- [ ] Try to sign in again
- [ ] Should prompt for permissions again

---

## Verification Checklist Summary

After completing all tests, verify:

- [ ] ✅ Google sign-up creates new user correctly
- [ ] ✅ Google sign-in works for existing users
- [ ] ✅ Profile data syncs from Google properly
- [ ] ✅ User can update additional profile fields
- [ ] ✅ Account deletion removes all data
- [ ] ✅ Audit log tracks deletions
- [ ] ✅ No errors in browser console
- [ ] ✅ No errors in Supabase Function logs
- [ ] ✅ Privacy policy accurately describes OAuth
- [ ] ✅ Users can revoke OAuth access via Google

---

## Common Issues & Solutions

### Issue: "Invalid redirect URI"
**Solution:** Add your exact URL to Google Cloud Console authorized redirects

### Issue: Google consent screen shows "unverified app"
**Solution:** Expected for apps not yet verified by Google. Add test users in Google Cloud Console.

### Issue: Profile not created after OAuth
**Solution:** Check database trigger `handle_new_user_signup` in Supabase

### Issue: Account deletion fails
**Solution:** Check Supabase Functions logs, verify Service Role Key is set

### Issue: Session doesn't persist after refresh
**Solution:** Check browser localStorage, verify Supabase client initialization

---

## Testing Complete!

If all tests pass, your OAuth implementation is production-ready.

**Next Steps:**
1. Test on production environment (same checklist)
2. Submit app for Google OAuth verification (if needed)
3. Monitor authentication metrics in Supabase Dashboard
4. Review Supabase Auth logs for any issues

**Documentation:**
- Technical details: `GOOGLE_OAUTH_AUDIT_REPORT.md`
- Privacy policy: Visit `/privacy` on your app
- User guide: Consider creating help docs for users

---

## Test Results Log

**Date Tested:** _________________
**Tester:** _________________
**Environment:** [ ] Local [ ] Staging [ ] Production

| Test | Status | Notes |
|------|--------|-------|
| Google Sign-Up | ⬜ Pass ⬜ Fail | |
| Google Sign-In | ⬜ Pass ⬜ Fail | |
| Profile Creation | ⬜ Pass ⬜ Fail | |
| Account Deletion | ⬜ Pass ⬜ Fail | |
| Edge Cases | ⬜ Pass ⬜ Fail | |

**Issues Found:**
_________________________________________________________________________________
_________________________________________________________________________________

**Overall Result:** ⬜ PASS ⬜ FAIL ⬜ NEEDS WORK
