# ON1ON Live - Deployment Guide

## Quick Deploy to Netlify

### Prerequisites
- GitHub account with this repository
- Netlify account (free tier works)
- Supabase account with project set up

### Environment Variables

Set these in Netlify UI (Site settings → Build & deploy → Environment):

```bash
# Required - Supabase
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Required - Stripe
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
VITE_STRIPE_PRICE_STARTER_MONTHLY=your_price_id
VITE_STRIPE_PRICE_STARTER_ANNUAL=your_price_id
VITE_STRIPE_PRICE_PRO_MONTHLY=your_price_id
VITE_STRIPE_PRICE_PRO_ANNUAL=your_price_id
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=your_price_id
VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL=your_price_id

# Required - App Config
VITE_APP_URL=https://your-site.netlify.app
VITE_APP_DOMAIN=your-site.netlify.app
VITE_CALENDLY_URL=your_calendly_url

# Optional - AI Services
VITE_OPENAI_API_KEY=your_openai_key
VITE_ANTHROPIC_API_KEY=your_anthropic_key
VITE_TAVILY_API_KEY=your_tavily_key
```

### Deploy Steps

1. Push to GitHub (already done)
2. Go to [Netlify](https://app.netlify.com)
3. Click "Add new site" → "Import an existing project"
4. Connect to GitHub and select `KaiStats/ON1ON-LIVE`
5. Build settings should auto-detect:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Add all environment variables listed above
7. Click "Deploy site"

### Post-Deployment

1. Configure custom domain (if using)
2. Set up SSL (automatic with Netlify)
3. Configure Supabase edge functions
4. Test all functionality

## Troubleshooting

### Secrets Scanner Warning

If Netlify blocks the build due to secrets detection:
1. Verify no actual secrets are in the repository
2. All secrets should only be in Netlify UI environment variables
3. Use `.env.example` and `.env.template` files only as templates

### Build Fails

1. Check all required environment variables are set
2. Verify Node version matches `.nvmrc` (v20)
3. Check build logs for specific errors

## Security Notes

- Never commit `.env` files to git
- Only commit `.env.example` and `.env.template` with placeholder values
- All production secrets must be in Netlify environment variables
- Supabase anon key is safe to expose (it's for client-side use)
- Never expose service role keys
