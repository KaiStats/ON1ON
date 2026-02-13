# GPT-4 Vision Free Scan Setup Guide

## Why Free Scans Are Still Generic

The free scan edge function is now configured to use GPT-4 Vision, but **it requires your OPENAI_API_KEY to be set in Supabase secrets**.

Without the API key:
- Edge function falls back to generic analysis
- All users see the same results ($75,600)
- Photos are NOT actually analyzed
- No real AI vision processing happens

## How to Fix This (5 minutes)

### Step 1: Get Your OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Sign up or log in
3. Click "Create new secret key"
4. Name it "ON1ON Production"
5. Copy the key (starts with `sk-...`)

**Cost**: GPT-4 Vision is ~$0.01-0.03 per scan (3 high-detail images). Very affordable for a freemium feature.

### Step 2: Add Key to Supabase Secrets

1. Go to https://supabase.com/dashboard
2. Select your ON1ON project
3. Navigate to: **Project Settings → Edge Functions → Secrets**
4. Click "Add a new secret"
5. Enter:
   - **Name**: `OPENAI_API_KEY`
   - **Value**: Your OpenAI key from Step 1
6. Click "Add Secret"

### Step 3: Verify It's Working

1. Visit: https://on1on.live/ai-key-check
2. Click "Test API Key Configuration"
3. You should see:
   - ✅ API Key Configured!
   - Model: `gpt-4o-vision` (not `fallback-analysis`)

### Step 4: Test Free Scan

1. Go to https://on1on.live/free-scan
2. Upload 3 different photos
3. Get a new scan
4. Results should now be unique and specific to your photos!

## What This Enables

Once configured, GPT-4 Vision will:

1. **Read menu items** from the actual menu photo
2. **Analyze pricing** compared to market rates
3. **Evaluate operations** from interior setup
4. **Assess branding** from exterior photo
5. **Generate unique insights** for each scan

No more generic "$75,600" reports. Each user gets personalized analysis based on their ACTUAL truck photos.

## Cost Management

To keep costs under control:

- Edge function already includes conservative prompts
- Uses GPT-4o (most cost-effective vision model)
- 2000 token limit per response
- Estimated cost: $0.01-0.03 per scan
- 100 scans = $1-3
- 1000 scans = $10-30

This is extremely affordable for a freemium lead generation tool.

## Troubleshooting

### If the diagnostic shows "fallback-analysis":

1. Double-check the secret name is exactly `OPENAI_API_KEY` (case-sensitive)
2. Verify the key starts with `sk-` and is complete
3. Wait 1-2 minutes for Supabase to propagate the secret
4. Redeploy the edge function if needed:
   ```bash
   supabase functions deploy ai-free-scan
   ```

### If you're getting rate limit errors:

1. Check your OpenAI usage at https://platform.openai.com/usage
2. Add billing payment method if needed
3. Consider adding rate limiting on the edge function

## Next Steps

After setting up the API key:

1. Test with 2-3 different food truck photos
2. Verify each scan gives DIFFERENT results
3. Check that menu items match what's visible in photos
4. Monitor OpenAI usage in their dashboard

---

**Need Help?**

Visit /ai-key-check to diagnose the current status.

The edge function is already deployed and ready to use GPT-4 Vision - it just needs the API key to unlock it.
