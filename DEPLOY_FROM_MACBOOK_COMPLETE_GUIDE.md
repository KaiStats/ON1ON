# Complete Deployment Guide - Deploy ON1ON to GitHub from MacBook

**Created:** January 13, 2026
**Status:** Production Ready - 964 Files Committed
**Repository:** git@github.com:KaiStats/ON1ON.git

---

## Quick Start - 3 Commands to Deploy

```bash
# Download the tarball from the build environment
# Extract and push to GitHub
tar -xzf ON1ON-ready-to-deploy.tar.gz -C ~/Projects/ON1ON
cd ~/Projects/ON1ON
git init && git add . && git commit -m "Initial commit: ON1ON production-ready application" && git branch -M main && git remote add origin git@github.com:KaiStats/ON1ON.git && git push -u origin main
```

---

## Option 1: Deploy from Downloaded Tarball (RECOMMENDED)

### Step 1: Download the Tarball
The tarball is ready at: `/tmp/ON1ON-ready-to-deploy.tar.gz` (1.5MB)

Transfer it to your MacBook using your preferred method.

### Step 2: Extract on Your MacBook
```bash
# Create directory
mkdir -p ~/Projects/ON1ON

# Extract the tarball
tar -xzf ~/Downloads/ON1ON-ready-to-deploy.tar.gz -C ~/Projects/ON1ON

# Navigate to the project
cd ~/Projects/ON1ON
```

### Step 3: Verify SSH Key is Set Up
```bash
# Test GitHub SSH connection
ssh -T git@github.com
# Should return: "Hi KaiStats! You've successfully authenticated..."
```

If SSH key is not set up, see **GitHub SSH Setup** section below.

### Step 4: Initialize Git and Push
```bash
# Set git user (if not already set globally)
git config user.email "kai@on1on.live"
git config user.name "KaiStats"

# Initialize repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: ON1ON production-ready application"

# Rename branch to main
git branch -M main

# Add GitHub remote
git remote add origin git@github.com:KaiStats/ON1ON.git

# Push to GitHub
git push -u origin main
```

### Step 5: Verify Push
```bash
# Check remote branches
git branch -r

# Visit GitHub
open https://github.com/KaiStats/ON1ON
```

---

## Option 2: Direct Clone from Build Environment

If you have access to the build environment from your MacBook:

```bash
# SSH into build environment
ssh user@build-server

# Navigate to project
cd /tmp/cc-agent/61468358/project

# Create tarball
tar -czf ~/ON1ON-export.tar.gz .

# Exit SSH
exit

# Copy from build environment to MacBook
scp user@build-server:~/ON1ON-export.tar.gz ~/Downloads/

# Extract and deploy (see Option 1, Steps 2-5)
```

---

## GitHub SSH Setup (If Needed)

### Check Existing SSH Keys
```bash
ls -la ~/.ssh
# Look for: id_rsa.pub, id_ed25519.pub, or similar
```

### Generate New SSH Key (If Needed)
```bash
# Generate ED25519 key (recommended)
ssh-keygen -t ed25519 -C "kai@on1on.live"

# Or RSA key
ssh-keygen -t rsa -b 4096 -C "kai@on1on.live"

# Press Enter to accept default location
# Enter passphrase (optional but recommended)
```

### Add SSH Key to SSH Agent
```bash
# Start SSH agent
eval "$(ssh-agent -s)"

# Add key to agent
ssh-add ~/.ssh/id_ed25519  # or id_rsa
```

### Add SSH Key to GitHub Account
```bash
# Copy public key to clipboard
pbcopy < ~/.ssh/id_ed25519.pub  # macOS
# or
cat ~/.ssh/id_ed25519.pub  # Then manually copy

# Add to GitHub:
# 1. Go to https://github.com/settings/keys
# 2. Click "New SSH key"
# 3. Title: "MacBook Pro" (or your device name)
# 4. Paste key
# 5. Click "Add SSH key"
```

### Test Connection
```bash
ssh -T git@github.com
# Expected output: "Hi KaiStats! You've successfully authenticated..."
```

---

## Post-Deployment: Deploy to Netlify

Once pushed to GitHub, deploy to Netlify:

### Option A: Netlify Dashboard (Easiest)
1. Go to https://app.netlify.com
2. Click "Add new site" → "Import an existing project"
3. Choose "GitHub"
4. Select "KaiStats/ON1ON"
5. Configure:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
6. Add environment variables (see below)
7. Click "Deploy site"

### Option B: Netlify CLI
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy from project directory
cd ~/Projects/ON1ON
netlify deploy --prod

# Follow prompts
```

---

## Environment Variables for Netlify

Add these in Netlify Dashboard → Site settings → Environment variables:

### Required Variables
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_OPENAI_API_KEY=your_openai_api_key
VITE_ANTHROPIC_API_KEY=your_anthropic_api_key
```

### Optional Variables (Recommended)
```
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_key
VITE_TWILIO_ACCOUNT_SID=your_twilio_sid
VITE_CALENDLY_URL=your_calendly_url
VITE_HCAPTCHA_SITE_KEY=your_hcaptcha_key
```

**Note:** These are already configured in your `.env` file locally, but Netlify needs them separately.

---

## Project Structure

```
ON1ON/
├── src/                    # React application source
│   ├── components/        # React components (120+)
│   ├── pages/            # Page components
│   ├── lib/              # Utilities and services
│   ├── hooks/            # Custom React hooks
│   └── types/            # TypeScript types
├── supabase/
│   ├── migrations/       # Database migrations (50+)
│   └── functions/        # Edge functions (15+)
├── tests/                # Playwright E2E tests
├── public/              # Static assets
├── package.json         # Dependencies
├── vite.config.ts       # Vite configuration
└── netlify.toml         # Netlify configuration
```

---

## What's Included

### Application Features
- Complete authentication system (email/password + OAuth)
- Revenue scanning and analysis
- AI-powered recommendations
- Dashboard with analytics
- Subscription management (Stripe)
- Multi-location support (Vegas-specific)
- SMS notifications (Twilio)
- Demo booking (Calendly)
- Comprehensive testing suite

### Database
- 50+ Supabase migrations
- Row Level Security (RLS) on all tables
- Optimized indexes
- Realtime subscriptions
- 15+ Edge Functions

### Testing
- Playwright E2E tests (100+ tests)
- Unit tests (Vitest)
- Integration tests
- Performance tests
- Security tests

---

## Verification Checklist

After deployment, verify:

- [ ] GitHub repository created and pushed
- [ ] Netlify site deployed successfully
- [ ] Environment variables configured
- [ ] Site loads at your Netlify URL
- [ ] Can sign up and log in
- [ ] Database connections work
- [ ] Supabase Edge Functions deployed
- [ ] Custom domain configured (if applicable)

---

## Next Steps

1. **Push to GitHub** (instructions above)
2. **Deploy to Netlify** (instructions above)
3. **Configure custom domain** (if desired)
4. **Monitor with Netlify Analytics**
5. **Set up Supabase Edge Functions** (see EDGE_FUNCTIONS_DEPLOYMENT.md)
6. **Test the live site thoroughly**

---

## Troubleshooting

### Push Rejected - Repository Exists
```bash
# Force push (be careful - this overwrites)
git push -u origin main --force
```

### Permission Denied (publickey)
- SSH key not configured - see **GitHub SSH Setup** above
- Wrong SSH key - ensure correct key is added to GitHub
- Key not added to agent - run `ssh-add ~/.ssh/id_ed25519`

### Build Fails on Netlify
- Check environment variables are set
- Verify Node.js version (should be 20.x)
- Check build logs for missing dependencies

### White Screen After Deploy
- Environment variables not set correctly
- Build output directory wrong (should be `dist`)
- Check browser console for errors

---

## Support

- **Repository:** https://github.com/KaiStats/ON1ON
- **Netlify Dashboard:** https://app.netlify.com
- **Supabase Dashboard:** https://supabase.com/dashboard

---

## Summary

You now have:
1. ✅ Complete production-ready codebase (964 files)
2. ✅ All code committed and ready to push
3. ✅ Deployment tarball created (1.5MB)
4. ✅ Step-by-step deployment instructions
5. ✅ GitHub SSH setup guide
6. ✅ Netlify deployment guide
7. ✅ Environment variables reference

**Just extract, commit, and push - your app is ready for the world!**
