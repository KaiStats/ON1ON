# Quick OAuth Testing Checklist

Once you've configured Google OAuth in Supabase Dashboard, use this quick checklist for end-to-end testing.

## Prerequisites ✓
- [x] Code implementation complete
- [x] Edge functions deployed
- [x] Database migrations applied
- [x] Privacy policy updated
- [ ] Google OAuth configured in Supabase Dashboard

---

## Quick Test (10 minutes)

### Test 1: Sign Up with Google (3 min)
1. Go to `/signup`
2. Click "Continue with Google"
3. Select Google account
4. Grant permissions
5. Should redirect to `/dashboard`
6. **Verify:** You're logged in and see your dashboard

### Test 2: Sign Out & Sign In (2 min)
1. Click "Sign Out" in Settings
2. Go to `/login`
3. Click "Continue with Google"
4. Should redirect to `/dashboard` immediately
5. **Verify:** No re-authorization needed, instant login

### Test 3: Delete Account (5 min)
1. Go to Settings → Data & Privacy
2. Click "Delete My Account"
3. Confirm both dialogs
4. Enter optional reason
5. Wait for deletion to complete
6. **Verify:**
   - Success message shown
   - Automatically logged out
   - Redirected to homepage

### Test 4: Verify Deletion
1. Try to sign in with the same Google account
2. Should work as a NEW user (fresh signup)
3. **Verify:** New account created with fresh user ID

---

## Success Criteria

✅ All 4 tests pass without errors
✅ No console errors during any test
✅ Account deletion removes all data
✅ Can re-signup after deletion

---

## If Any Test Fails

1. Check browser console for errors
2. Check Supabase Functions logs
3. See `OAUTH_TESTING_GUIDE.md` for detailed troubleshooting
4. Verify Google OAuth configuration in Supabase Dashboard

---

## Configuration Reminder

Before testing, ensure in Supabase Dashboard:

**Authentication → Providers → Google**
- [ ] Enabled: ✓
- [ ] Client ID: [from Google Cloud Console]
- [ ] Client Secret: [from Google Cloud Console]
- [ ] Authorized Redirect URIs:
  - `http://localhost:5173/dashboard` (local)
  - `https://on1on.live/dashboard` (production)

**Google Cloud Console**
- [ ] OAuth consent screen configured
- [ ] Authorized redirect URIs match Supabase exactly
- [ ] Scopes include email and profile

---

## Ready to Test?

Run: `npm run dev`

Then open: http://localhost:5173/signup

Click "Continue with Google" and follow the checklist above!
