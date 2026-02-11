# 🚀 AI Services Quick Start - ON1ON.Live

## 1-Minute Setup Guide

### Step 1: Get Your API Keys (5 minutes)

```bash
# Open these URLs and sign up:
1. Anthropic Claude: https://console.anthropic.com/settings/keys
2. OpenAI GPT-4: https://platform.openai.com/api-keys
3. Brave Search: https://brave.com/search/api/
4. Tavily: https://app.tavily.com/
```

### Step 2: Add to Supabase (1 minute)

```bash
# Copy-paste these commands with your actual keys:
supabase secrets set ANTHROPIC_API_KEY=sk-ant-xxxxx
supabase secrets set OPENAI_API_KEY=sk-xxxxx
supabase secrets set BRAVE_SEARCH_API_KEY=BSxxxxxx
supabase secrets set TAVILY_API_KEY=tvly-xxxxx
```

### Step 3: Verify (30 seconds)

```bash
# Check secrets are set:
supabase secrets list

# You should see all 4 services listed
```

---

## What Each Service Does

| Service | What It Does | When It's Used |
|---------|--------------|----------------|
| **Anthropic Claude** | Analyzes photos of menus, interiors, storefronts | User uploads images for revenue scan |
| **OpenAI GPT-4** | Generates reports, provides AI advice | After analysis, in AI Advisor chat |
| **Brave Search** | Finds local events, competitors, market trends | Background market intelligence |
| **Tavily** | Deep research on competitors, pricing, regulations | Advanced competitive analysis |

---

## Free Tier Limits

- **Anthropic**: $5 credit (≈ 30-50 scans)
- **OpenAI**: $5 credit (≈ 100 reports)
- **Brave**: 2,000 queries/month FREE
- **Tavily**: 1,000 calls/month FREE

**Total Free Tier**: ~50-100 complete scans before any costs

---

## Troubleshooting

### "API key not found" error?
```bash
# Make sure you're logged into the right Supabase project:
supabase link --project-ref your-project-ref

# Then set secrets again:
supabase secrets set ANTHROPIC_API_KEY=your_key
```

### "Unauthorized" error?
- Check your API key is valid at the provider's dashboard
- Make sure you copied the full key (no spaces/truncation)
- Verify the key hasn't expired

### Edge function failing?
```bash
# Check function logs:
supabase functions logs ai-unified-service

# Common issues:
# - API key missing: Set it with 'supabase secrets set'
# - Wrong key name: Use exact names (ANTHROPIC_API_KEY, not CLAUDE_KEY)
# - Rate limit hit: Wait or upgrade plan
```

---

## Cost Monitoring

```sql
-- Track AI usage and costs
SELECT
  service,
  COUNT(*) as calls,
  SUM(cost_estimate) as total_cost
FROM ai_usage_tracking
WHERE created_at > now() - interval '30 days'
GROUP BY service;
```

---

## Need Help?

- **Full Documentation**: See `AI_SERVICES_AUDIT_2026.md`
- **Support**: Open an issue on GitHub
- **Questions**: Contact support@on1on.live

---

**Ready to go?** Deploy your edge functions and start scanning! 🎉
