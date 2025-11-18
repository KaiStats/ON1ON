# Domain Setup Guide for on1on.live

## Current Status

Your app is built and ready to deploy, but the domain `on1on.live` needs DNS configuration to work.

## Testing Options

### Option 1: Local Development (Recommended for Testing)

The dev server is now running. Access your app at:

**Local URL:** `http://localhost:5173`

This gives you the full app experience with hot reload for any changes.

To start it manually later:
```bash
npm run dev
```

### Option 2: Netlify Preview URL

If you've already deployed to Netlify, you have a preview URL that works without domain setup:

**Format:** `https://[your-site-name].netlify.app`

To find it:
1. Log into Netlify dashboard
2. Find your site in the list
3. Copy the preview URL shown

## Setting Up on1on.live Domain

### Prerequisites

- Netlify account with your site deployed
- Access to your domain registrar where you purchased `on1on.live`

### Step 1: Deploy to Netlify

If not already deployed:

1. **Install Netlify CLI** (if needed):
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify:**
   ```bash
   netlify login
   ```

3. **Initialize and Deploy:**
   ```bash
   netlify init
   ```

   Follow the prompts:
   - Create a new site or link existing
   - Build command: `npm run build`
   - Publish directory: `dist`

4. **Deploy:**
   ```bash
   netlify deploy --prod
   ```

### Step 2: Add Custom Domain in Netlify

1. Go to [Netlify Dashboard](https://app.netlify.com)
2. Select your site
3. Go to **Site settings** → **Domain management**
4. Click **Add custom domain**
5. Enter: `on1on.live`
6. Click **Verify**
7. Netlify will show DNS instructions

### Step 3: Configure DNS Records

Netlify will provide one of these setups:

#### Option A: Netlify DNS (Easiest)

1. Copy the nameservers Netlify provides (usually 4 nameservers)
2. Go to your domain registrar (GoDaddy, Namecheap, etc.)
3. Find DNS/Nameserver settings
4. Replace existing nameservers with Netlify's nameservers
5. Save changes
6. Wait 24-48 hours for propagation (usually faster)

#### Option B: Custom DNS Records

If you want to keep your current nameservers:

1. In Netlify, note the DNS target (usually `[site-name].netlify.app`)
2. Go to your domain registrar's DNS settings
3. Add these records:

   **For Root Domain (on1on.live):**
   ```
   Type: A
   Name: @
   Value: 75.2.60.5
   TTL: 3600
   ```

   **For WWW Subdomain:**
   ```
   Type: CNAME
   Name: www
   Value: [your-site-name].netlify.app
   TTL: 3600
   ```

4. Save changes
5. Wait 1-24 hours for DNS propagation

### Step 4: Enable HTTPS

Netlify automatically provides free SSL certificates:

1. In Netlify Dashboard → **Domain settings**
2. Find **HTTPS** section
3. Click **Verify DNS configuration**
4. Once verified, click **Provision certificate**
5. Wait 1-2 minutes for SSL to activate

### Step 5: Verify It Works

After DNS propagates (1-48 hours):

1. Visit `https://on1on.live`
2. Verify SSL certificate is active (padlock icon)
3. Test all features:
   - Sign up / Login
   - Revenue Auditor tool
   - Permit Predictor tool
   - Payment flows

## Environment Variables

Make sure these are configured in Netlify:

1. Go to **Site settings** → **Environment variables**
2. Add all variables from your `.env` file:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_ANTHROPIC_API_KEY`
   - `VITE_OPENAI_API_KEY`
   - `VITE_STRIPE_PUBLISHABLE_KEY`
   - Any other `VITE_*` variables

**Important:** After adding environment variables, redeploy:
```bash
netlify deploy --prod
```

## Troubleshooting

### "Site can't be reached" Error

- **Cause:** DNS not configured or still propagating
- **Solution:** Wait 1-48 hours after DNS changes, or use Netlify preview URL

### SSL Certificate Error

- **Cause:** HTTPS not provisioned yet
- **Solution:** Wait 1-2 minutes after DNS verification, then provision cert in Netlify

### "Mixed Content" Warnings

- **Cause:** HTTP resources loaded on HTTPS site
- **Solution:** All API calls and resources use HTTPS in code (already configured)

### Environment Variables Not Working

- **Cause:** Not deployed after adding variables
- **Solution:** Redeploy with `netlify deploy --prod`

### DNS Not Propagating

Check DNS status:
```bash
nslookup on1on.live
```

Or use online tools:
- [DNS Checker](https://dnschecker.org)
- [What's My DNS](https://whatsmydns.net)

## Quick Reference

### Common Netlify Commands

```bash
# Deploy to production
netlify deploy --prod

# Open Netlify dashboard for this site
netlify open

# Check deployment status
netlify status

# View deploy logs
netlify logs

# Run build locally (preview)
netlify build
```

### DNS Propagation Times

- Local ISP: 1-2 hours
- Regional: 4-8 hours
- Global: 24-48 hours
- Worst case: 72 hours

### Support Resources

- **Netlify Docs:** [docs.netlify.com](https://docs.netlify.com)
- **DNS Help:** [docs.netlify.com/domains-https/custom-domains](https://docs.netlify.com/domains-https/custom-domains)
- **SSL Help:** [docs.netlify.com/domains-https/https-ssl](https://docs.netlify.com/domains-https/https-ssl)

## Current Setup Summary

**App Status:** ✅ Built and ready
**Local Dev Server:** ✅ Running at `http://localhost:5173`
**Domain Status:** ⏳ Needs DNS configuration
**Deployment:** ⏳ Needs Netlify setup
**SSL:** ⏳ Will auto-provision after domain setup

## Next Steps

1. ✅ Test app locally at `http://localhost:5173`
2. ⏳ Deploy to Netlify
3. ⏳ Configure DNS for `on1on.live`
4. ⏳ Wait for DNS propagation
5. ⏳ Test production site

---

**Need Help?** The app is working locally right now. Test all the new red flag and approval booster features there while DNS propagates!
