# 🔧 Deployment Troubleshooting Guide

**Quick solutions to common deployment issues**

---

## 🚨 Critical Issues (Site Down)

### Issue: Site Won't Load at All

**Symptoms:** White screen, "Site not found", or timeout

**Solutions:**

1. **Check Netlify Deploy Status**
   ```
   Go to: app.netlify.com → Your site → Deploys
   Look for: Last deploy status

   If failed:
     - Click on failed deploy
     - Read error message
     - Check build logs
     - Fix error in code
     - Push to GitHub
   ```

2. **Verify DNS Configuration**
   ```
   Run: dig on1on.live

   Should show:
     - A record pointing to Netlify IP
     - OR CNAME pointing to netlify.app

   If wrong:
     - Update DNS at your registrar
     - Wait 5-60 minutes for propagation
     - Test with: https://whatsmydns.net
   ```

3. **Check SSL Certificate**
   ```
   Go to: Netlify → Domain settings → HTTPS

   Should show: "HTTPS enabled"

   If not:
     - Click "Verify DNS configuration"
     - Wait 5 minutes
     - Click "Provision certificate"
   ```

**Quick Fix:**
```bash
# Redeploy site
Go to Netlify → Deploys → Trigger deploy → Deploy site
```

---

## 🔐 Authentication Issues

### Issue: Can't Sign Up / Login

**Symptoms:** "Invalid credentials", "User not found", or infinite loading

**Solutions:**

1. **Verify Supabase Environment Variables**
   ```
   Netlify → Environment variables → Check:

   VITE_SUPABASE_URL=https://abc.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ... (should be LONG)

   If missing or wrong:
     - Update in Netlify
     - Trigger new deploy
   ```

2. **Check Supabase Auth URLs**
   ```
   Supabase → Authentication → URL Configuration

   Site URL: https://on1on.live
   Redirect URLs:
     - https://on1on.live/dashboard
     - https://on1on.live/login
     - https://on1on.live/signup

   If wrong:
     - Update in Supabase
     - No redeploy needed
   ```

3. **Check Browser Console**
   ```
   Open DevTools (F12) → Console

   Look for:
     - "CORS error" → Check Auth URLs
     - "Invalid API key" → Check env vars
     - "Network error" → Check Supabase status
   ```

**Quick Fix:**
```bash
# Test with Supabase directly
curl https://YOUR_PROJECT.supabase.co/auth/v1/signup \
  -H "apikey: YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123456"}'

# Should return user object, not error
```

### Issue: "User profile not created"

**Symptoms:** Login works but dashboard shows errors

**Solutions:**

1. **Check Database Trigger**
   ```sql
   -- In Supabase SQL Editor, verify trigger exists:
   SELECT * FROM pg_trigger
   WHERE tgname = 'on_auth_user_created';

   If missing:
     - Run migration: 20251114161548_fix_user_profile_creation_on_signup.sql
   ```

2. **Manually Create Profile**
   ```sql
   -- In Supabase SQL Editor:
   INSERT INTO user_profiles (id, email, full_name)
   VALUES (
     'USER_ID_FROM_AUTH_USERS',
     'user@example.com',
     'Test User'
   );
   ```

---

## 💳 Payment Issues

### Issue: Stripe Checkout Won't Load

**Symptoms:** "Invalid Stripe key", checkout page doesn't appear

**Solutions:**

1. **Verify Stripe Keys in Netlify**
   ```
   Netlify → Environment variables → Check:

   VITE_STRIPE_PUBLISHABLE_KEY=pk_live_... (or pk_test_...)
   VITE_STRIPE_PRICE_STARTER_MONTHLY=price_...
   VITE_STRIPE_PRICE_PROFESSIONAL_MONTHLY=price_...
   VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=price_...

   All 8 price IDs must be set
   ```

2. **Test with Stripe Test Mode**
   ```
   Use test keys first:
   - pk_test_... (publishable)
   - sk_test_... (secret)
   - Test card: 4242 4242 4242 4242
   ```

3. **Check Browser Console**
   ```
   F12 → Console → Look for:
   - "Stripe: Missing publishable key"
   - "Stripe: Invalid price ID"
   ```

**Quick Fix:**
```javascript
// Test Stripe in browser console:
console.log(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

// Should print: pk_live_... or pk_test_...
// If undefined, env vars not loaded
```

### Issue: Payment Succeeds But Subscription Not Created

**Symptoms:** Checkout completes, but dashboard doesn't show subscription

**Solutions:**

1. **Check Stripe Webhooks**
   ```
   Stripe Dashboard → Developers → Webhooks

   Verify:
     - Endpoint URL: https://YOUR_PROJECT.supabase.co/functions/v1/stripe-webhook
     - Status: Enabled
     - Recent events: Showing activity
   ```

2. **Test Webhook Endpoint**
   ```bash
   # Send test event from Stripe Dashboard
   Stripe → Webhooks → Select endpoint → Send test webhook

   Should see:
     - 200 OK response
     - Event logged in Supabase
   ```

3. **Check Supabase Logs**
   ```
   Supabase → Edge Functions → stripe-webhook → Logs

   Look for:
     - "Webhook received"
     - "Subscription created"
     - Any error messages
   ```

4. **Verify Webhook Secret**
   ```
   Supabase → Project Settings → Edge Functions → Secrets

   STRIPE_WEBHOOK_SECRET=whsec_...

   Must match signing secret in Stripe Dashboard
   ```

**Quick Fix:**
```bash
# Manually update subscription in Supabase SQL Editor:
UPDATE user_profiles
SET
  subscription_tier = 'starter',
  subscription_status = 'active'
WHERE email = 'user@example.com';
```

---

## 🤖 AI Features Not Working

### Issue: Revenue Scan Fails

**Symptoms:** "Analysis failed", "Timeout", or infinite loading

**Solutions:**

1. **Check API Keys in Supabase Secrets**
   ```
   Supabase → Project Settings → Edge Functions → Secrets

   Verify:
     OPENAI_API_KEY=sk-proj-...
     ANTHROPIC_API_KEY=sk-ant-...
     TAVILY_API_KEY=tvly-...
   ```

2. **Test API Keys**
   ```bash
   # Test OpenAI
   curl https://api.openai.com/v1/models \
     -H "Authorization: Bearer $OPENAI_API_KEY"

   # Should return list of models, not error

   # Test Anthropic
   curl https://api.anthropic.com/v1/messages \
     -H "x-api-key: $ANTHROPIC_API_KEY" \
     -H "anthropic-version: 2023-06-01"

   # Should return 400 (missing body), NOT 401 (invalid key)
   ```

3. **Check Edge Function Logs**
   ```
   Supabase → Edge Functions → ai-revenue-analysis → Logs

   Look for:
     - "Rate limit exceeded"
     - "Invalid API key"
     - "Timeout"
   ```

4. **Verify API Billing**
   ```
   OpenAI Dashboard → Usage
   Anthropic Console → Usage

   Ensure:
     - Billing method added
     - Not over quota
     - Account in good standing
   ```

**Quick Fix:**
```bash
# Test edge function directly:
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/ai-revenue-analysis \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "businessName": "Test Food Truck",
    "imageUrl": "https://example.com/test.jpg"
  }'

# Should return analysis, not error
```

### Issue: AI Response Too Slow

**Symptoms:** Takes > 30 seconds, times out

**Solutions:**

1. **Check API Response Times**
   ```
   OpenAI: Usually 5-10 seconds
   Anthropic: Usually 3-8 seconds

   If slower:
     - Check API status pages
     - Try different model
     - Reduce prompt length
   ```

2. **Increase Function Timeout**
   ```typescript
   // In supabase/functions/ai-revenue-analysis/index.ts
   Deno.serve({
     timeout: 60000  // 60 seconds
   }, handler);
   ```

---

## 📊 Monitoring Not Working

### Issue: Sentry Not Receiving Errors

**Solutions:**

1. **Verify Sentry DSN**
   ```
   Netlify → Environment variables

   VITE_SENTRY_DSN=https://abc@o123.ingest.sentry.io/456
   VITE_SENTRY_ENVIRONMENT=production
   ```

2. **Test Sentry Integration**
   ```javascript
   // In browser console on your site:
   throw new Error("Test error for Sentry");

   // Should appear in Sentry dashboard within 1 minute
   ```

3. **Check Sentry Quota**
   ```
   Sentry → Settings → Subscription

   Ensure not over quota (5,000 errors/month on free tier)
   ```

### Issue: Plausible Not Showing Traffic

**Solutions:**

1. **Verify Script Tag**
   ```html
   <!-- In index.html -->
   <script defer data-domain="on1on.live"
     src="https://plausible.io/js/script.js"></script>
   ```

2. **Check Ad Blocker**
   ```
   Disable browser ad blockers
   Many block analytics scripts
   ```

3. **Test in Incognito Mode**
   ```
   Open site in private/incognito window
   Check Plausible real-time dashboard
   ```

### Issue: Better Uptime Showing Down

**Solutions:**

1. **Verify Monitor URL**
   ```
   Better Uptime → Monitors → Edit

   URL: https://on1on.live (NOT http://)
   ```

2. **Check Site Actually Up**
   ```bash
   curl -I https://on1on.live

   Should return: HTTP/2 200
   ```

3. **Whitelist Better Uptime IPs**
   ```
   If using firewall, whitelist:
   - Better Uptime monitoring IPs
   - Check their documentation
   ```

---

## 🐛 Build Failures

### Issue: Build Fails in Netlify

**Symptoms:** Deploy fails with error message

**Solutions:**

1. **Check Build Logs**
   ```
   Netlify → Deploys → Failed deploy → View logs

   Common errors:
     - "Module not found" → Run npm install
     - "Type error" → Run npm run typecheck
     - "Out of memory" → Increase build resources
   ```

2. **Test Build Locally**
   ```bash
   npm install
   npm run build

   If succeeds locally but fails on Netlify:
     - Check Node version matches (18.x)
     - Check environment variables
   ```

3. **Clear Build Cache**
   ```
   Netlify → Deploys → Trigger deploy → Clear cache and deploy
   ```

### Issue: TypeScript Errors in Build

**Solutions:**

```bash
# Run type check locally
npm run typecheck

# Fix all errors before deploying
# Common fixes:
# - Add missing type imports
# - Fix any/unknown types
# - Add missing properties
```

---

## 🔍 Debugging Tools

### Check Environment Variables
```bash
# In Netlify deploy log, look for:
"Environment variables loaded: 11"

# Should match your variable count
```

### Check Supabase Connection
```javascript
// In browser console:
const { data, error } = await window.supabase.auth.getSession();
console.log(data, error);

// Should return session or null, not error
```

### Check Stripe Connection
```javascript
// In browser console:
const stripe = window.Stripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
console.log(stripe);

// Should return Stripe object, not undefined
```

### Check API Endpoints
```bash
# Test Supabase health
curl https://YOUR_PROJECT.supabase.co/rest/v1/

# Should return: "OK"

# Test edge functions
curl https://YOUR_PROJECT.supabase.co/functions/v1/

# Should NOT return 404
```

---

## 📞 When to Contact Support

Contact support if:

1. **Persistent outages** (> 15 minutes)
   - Netlify: support@netlify.com
   - Supabase: support@supabase.com

2. **Billing issues**
   - Stripe: https://support.stripe.com
   - Contact within 24 hours

3. **Security concerns**
   - Report immediately to all affected services
   - Document incident timeline

4. **Data loss**
   - Supabase: Immediate support ticket
   - Check backups first

---

## ✅ Verification Checklist After Fixing

After any fix, verify ALL of these:

- [ ] Site loads at https://on1on.live
- [ ] No console errors
- [ ] Signup creates user
- [ ] Login works
- [ ] Payment processes
- [ ] AI scan returns results
- [ ] Sentry receiving errors
- [ ] Plausible showing traffic
- [ ] Better Uptime shows UP

---

## 🎯 Prevention Tips

1. **Always test locally first**
   ```bash
   npm run build
   npm run preview
   ```

2. **Use staging environment**
   - Create preview deploy in Netlify
   - Test before promoting to production

3. **Monitor regularly**
   - Check dashboards daily
   - Set up alerts
   - Review logs weekly

4. **Keep dependencies updated**
   ```bash
   npm outdated
   npm update
   ```

5. **Document changes**
   - Git commit messages
   - Change log
   - Known issues

---

**Still stuck? Check COMPLETE_PRODUCTION_SETUP_GUIDE.md for more details!**
