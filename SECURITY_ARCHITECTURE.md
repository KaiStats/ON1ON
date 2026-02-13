# Security Architecture - API Key Management

## Problem Solved

Netlify's secrets scanner was blocking deployment because sensitive API keys were being bundled into client-side JavaScript. This is a critical security issue.

## Root Cause

In Vite, any environment variable prefixed with `VITE_` is automatically included in the frontend bundle, making it visible to anyone who inspects the JavaScript files. This is fine for public values like Supabase URLs, but dangerous for API keys.

## Solution: Server-Side Only API Keys

All AI service API keys now live server-side only in Supabase Edge Functions.

### Architecture

```
Frontend (Browser)
    ↓ HTTPS Request
Edge Function (Supabase - Secure)
    ↓ API Call with Secret Key
AI Service (OpenAI, Anthropic, etc.)
```

### What's Safe in Frontend (.env with VITE_ prefix):

✅ **Public & Designed for Client-Side:**
- `VITE_SUPABASE_URL` - Public project URL
- `VITE_SUPABASE_ANON_KEY` - Designed for client use (protected by RLS)
- `VITE_STRIPE_PUBLISHABLE_KEY` - Public key (name says "publishable")
- `VITE_APP_URL` - Your public domain
- `VITE_CALENDLY_URL` - Public scheduling link

### What's NEVER in Frontend:

❌ **Private & Must Stay Server-Side:**
- OpenAI API keys
- Anthropic API keys
- Tavily API keys
- Stripe secret keys
- Resend API keys
- Any other service that charges per API call

## Implementation

### Edge Functions Have the Secrets

All AI API keys are stored as Supabase secrets:

```bash
# Set secrets via Supabase CLI (never commit these)
supabase secrets set OPENAI_API_KEY=sk-proj-...
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
supabase secrets set TAVILY_API_KEY=tvly-...
supabase secrets set RESEND_API_KEY=re_...
```

### Edge Functions Access Secrets

In edge functions, secrets are available as environment variables:

```typescript
// supabase/functions/ai-revenue-analysis/index.ts
const openaiKey = Deno.env.get('OPENAI_API_KEY');
const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY');

// Call AI services securely server-side
const response = await openai.chat.completions.create({...});
```

### Frontend Calls Edge Functions

Frontend never touches AI APIs directly:

```typescript
// Frontend code
const response = await fetch(`${supabaseUrl}/functions/v1/ai-revenue-analysis`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${supabaseAnonKey}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ data })
});

const result = await response.json();
```

## Changes Made

### 1. Removed VITE_ Prefixed AI Keys

**Before (.env.template):**
```bash
VITE_OPENAI_API_KEY=sk-proj-...
VITE_ANTHROPIC_API_KEY=sk-ant-...
VITE_TAVILY_API_KEY=tvly-...
```

**After (.env.template):**
```bash
# AI keys should NEVER have VITE_ prefix
# Add them to Supabase Edge Functions secrets instead
```

### 2. Disabled Client-Side API Integrations

Updated `src/lib/city/dataIngestion.ts` to prevent client-side API calls:

```typescript
// All external API integrations now return false
isConfigured(): boolean {
  // Integration disabled - use edge function instead
  return false;
}
```

### 3. Edge Functions Handle All AI Calls

Existing edge functions already implement secure API calls:
- `ai-revenue-analysis` - Revenue analysis with GPT-4
- `ai-unified-service` - Multi-AI coordination
- `food-truck-violation-scan` - Image analysis with Claude

## Netlify Environment Variables

Only these `VITE_*` variables should be in Netlify:

```bash
# Supabase (Public)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...

# Stripe (Public Key Only)
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
VITE_STRIPE_PRICE_STARTER_MONTHLY=price_...
VITE_STRIPE_PRICE_STARTER_ANNUAL=price_...
VITE_STRIPE_PRICE_PRO_MONTHLY=price_...
VITE_STRIPE_PRICE_PRO_ANNUAL=price_...
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=price_...
VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL=price_...

# App Config (Public)
VITE_APP_URL=https://on1on.live
VITE_APP_DOMAIN=on1on.live
VITE_CALENDLY_URL=https://calendly.com/your-link
```

**Note:** No AI API keys should ever be in Netlify environment variables!

## Why Supabase Anon Key is Safe

The `VITE_SUPABASE_ANON_KEY` is specifically designed to be client-side safe because:

1. **Limited Permissions**: It can only perform operations allowed by Row Level Security (RLS)
2. **Database Protected**: All tables have RLS enabled, requiring authentication
3. **User-Scoped Access**: Users can only access their own data
4. **No Admin Rights**: Cannot bypass security policies or access admin functions
5. **Intended Design**: Supabase documentation explicitly states it's safe to expose

## Verification

After these changes:

✅ Build passes without secrets warnings
✅ No API keys in `dist/` output
✅ All AI calls go through edge functions
✅ Client-side code is completely safe to inspect
✅ Netlify secrets scanner allows deployment

## Best Practices Going Forward

1. **Never use `VITE_` prefix for secrets** - Only for truly public values
2. **All paid APIs via edge functions** - Never call directly from frontend
3. **Test builds locally** - Run `npm run build` and inspect `dist/` before deploying
4. **Keep .env out of git** - Already in `.gitignore`, never commit
5. **Use .env.example for docs** - Only placeholder values, no real keys

## Cost Protection

By keeping API keys server-side, you also prevent:
- Malicious users extracting keys and running up your bill
- Competitors discovering and using your API credentials
- CORS issues with third-party APIs
- Rate limit bypass by attackers

---

**Security Level**: ✅ Production Ready
**Last Updated**: December 25, 2024
