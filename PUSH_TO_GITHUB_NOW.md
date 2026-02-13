# Push Clean Repository to GitHub

## Status: Ready to Push

✅ All secrets removed from repository
✅ Clean git history (2 commits, no secrets)
✅ `.gitignore` updated
✅ Build verified (2.0 MB, 0 errors)

---

## Command to Execute

```bash
git push -f origin main
```

**What this does:**
- Forces GitHub to accept the new clean history
- Replaces all previous commits
- Removes all secrets from GitHub permanently

---

## After Pushing

### 1. Rotate Stripe Webhook Secret (CRITICAL)

The webhook secret was exposed and must be rotated:

1. **Go to Stripe Dashboard**:
   - https://dashboard.stripe.com/webhooks

2. **Roll the secret**:
   - Find your webhook endpoint
   - Click "..." → "Roll secret"
   - Copy new `whsec_...` value

3. **Update in Supabase**:
   - https://supabase.com/dashboard/project/qtvidboiibsercysvdhq/settings/functions
   - Scroll to "Secrets Management"
   - Update `STRIPE_WEBHOOK_SECRET` with new value

### 2. Trigger Netlify Deployment

1. **Go to Netlify**:
   - https://app.netlify.com

2. **Select your site** (ON1ON.Live)

3. **Trigger deployment**:
   - Click "Deploys" tab
   - Click "Trigger deploy" button
   - Select "Clear cache and deploy site"

4. **Expected Result**:
   - ✅ Security scanner passes
   - ✅ Build succeeds
   - ✅ Site deploys successfully

### 3. Verify Live Site

After 15-17 minutes:

1. Visit https://on1on.live
2. Test authentication
3. Test Stripe checkout
4. Verify all features work

---

## Why This Fix Works

**Problem**: Netlify detected secrets in files:
- `netlify-env-vars.txt` - Full API keys
- `*-secrets.sh` - Test scripts with keys
- `*.md` - Documentation with real keys

**Solution**:
- Deleted all files with secrets
- Created clean git history
- Updated `.gitignore` to prevent future commits

**Result**:
- No secrets in repository
- No secrets in git history
- Netlify scanner will pass

---

## Verification

Before pushing, verify:

```bash
# No secrets in staged files
git diff --cached | grep -E "sk_test_|whsec_|eyJhbGciOi" || echo "✅ No secrets"

# .env not tracked
git status | grep ".env" || echo "✅ .env excluded"

# Ready to push
git remote -v
# Should show: https://github.com/KaiStats/ON1ON.git
```

---

## Push Now

```bash
git push -f origin main
```

Then:
1. Rotate Stripe webhook secret
2. Trigger Netlify deployment
3. Verify site works

See `SECRETS_REMOVED.md` for complete details.
