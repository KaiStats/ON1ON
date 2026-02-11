# 🔐 NETLIFY ENVIRONMENT VARIABLES VERIFICATION GUIDE

## Quick Verification Steps

### 1. Access Netlify Dashboard
Go to: https://app.netlify.com

### 2. Select Your Site
- Site name: **mellifluous-marigold-75814f**
- Or go directly: https://app.netlify.com/sites/mellifluous-marigold-75814f

### 3. Check Environment Variables
1. Click **"Site Settings"** (left sidebar)
2. Click **"Environment Variables"** (left sidebar under Build & Deploy)
3. Verify these variables exist:

```
VITE_SUPABASE_URL = https://qtvidboiibsercysvdhq.supabase.co
VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF0dmlkYm9paWJzZXJjeXN2ZGhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2ODA5NTEsImV4cCI6MjA4MTI1Njk1MX0.RHrbkikOul673Tl5T2mxoSQYDg3rapsMdevVPe3Cdn8
```

### 4. Variable Configuration
Each variable should have:
- ✅ **All scopes** checked (Production, Deploy Previews, Branch Deploys)
- ✅ **All contexts** selected

### 5. Add Missing Variables
If any variable is missing:
1. Click **"Add a variable"**
2. Enter key: `VITE_SUPABASE_URL`
3. Enter value: `https://qtvidboiibsercysvdhq.supabase.co`
4. Check **all three scopes**
5. Click **"Create variable"**
6. Repeat for `VITE_SUPABASE_ANON_KEY`

### 6. Trigger Redeploy
After adding/verifying variables:
1. Go to **"Deploys"** tab
2. Click **"Trigger deploy"** dropdown
3. Select **"Clear cache and deploy site"**
4. Wait 2-3 minutes for deployment

### 7. Test Free Scan
After deployment completes, test at:
```
https://mellifluous-marigold-75814f.netlify.app/free-scan
```

Or use diagnostic page:
```
https://mellifluous-marigold-75814f.netlify.app/test-free-scan-live.html
```

---

## ✅ Verification Checklist

- [ ] Netlify dashboard accessed
- [ ] Site "mellifluous-marigold-75814f" selected
- [ ] Environment Variables page opened
- [ ] `VITE_SUPABASE_URL` variable exists with correct value
- [ ] `VITE_SUPABASE_ANON_KEY` variable exists with correct value
- [ ] Both variables have all 3 scopes checked
- [ ] Site redeployed with "Clear cache"
- [ ] Free scan page tested successfully
- [ ] Diagnostic tests all pass

---

## 🧪 Testing After Deploy

### Test 1: Visit Free Scan Page
1. Go to: https://mellifluous-marigold-75814f.netlify.app/free-scan
2. You should see: "Free Revenue Scan" heading
3. Enter email: test@example.com
4. Upload 3 test photos (any food-related images)
5. Click "Get Free Revenue Insights"
6. Wait 20-30 seconds
7. You should see: "Free Scan Complete!" with report

### Test 2: Diagnostic Page
1. Go to: https://mellifluous-marigold-75814f.netlify.app/test-free-scan-live.html
2. Run Test 1: "Health Check" - Should pass
3. Run Test 2: "CORS Test" - Should pass with green checkmark
4. Run Test 3: "Minimal Request" - Should pass with 200 status
5. Run Test 4: "Full Request" - Should pass with analysis report

### Test 3: Check Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Visit free scan page
4. Look for any red errors related to:
   - `VITE_SUPABASE_URL is undefined`
   - `VITE_SUPABASE_ANON_KEY is undefined`
5. If you see these, environment variables didn't load

---

## 🚨 Troubleshooting

### Issue: Variables Not Loading
**Symptoms:**
- Console shows "undefined" for env variables
- Free scan doesn't work
- Button doesn't respond

**Solution:**
1. Clear Netlify build cache
2. Go to **Deploys** > **Trigger deploy** > **Clear cache and deploy site**
3. Wait for new deployment
4. Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)

### Issue: CORS Errors
**Symptoms:**
- "CORS policy" errors in console
- Requests blocked

**Solution:**
- This is an edge function issue (already configured correctly)
- Should not occur if edge function is deployed

### Issue: 500 Error from Edge Function
**Symptoms:**
- Request completes but returns 500
- "AI services not configured" error

**Solution:**
- Edge function API keys missing in Supabase
- Check Supabase Dashboard > Project Settings > Edge Functions
- Verify `CLAUDE_API_KEY` and `OPENAI_API_KEY` are set

---

## 📊 Expected Results

### Successful Free Scan:
```json
{
  "success": true,
  "report": {
    "reportText": "...",
    "sections": {
      "menuItems": ["Item 1", "Item 2"],
      "pricing": "...",
      "location": "...",
      "opportunity": "..."
    },
    "tokenUsage": 400,
    "model": "gpt-4o-mini"
  }
}
```

### Successful Test Page:
- All 4 tests show green success badges
- CORS headers present in responses
- Status codes all 200 OK
- Report data structured correctly

---

## 🎯 SUCCESS CRITERIA

Your Free Scan is working correctly when:

✅ Environment variables show in Netlify dashboard
✅ Free scan page loads without console errors
✅ Email validation works (checkmark appears)
✅ Photo uploads work (all 3 photos)
✅ "Analyze" button becomes active
✅ Loading spinner appears when analyzing
✅ Report displays after 20-30 seconds
✅ Report shows all 4 sections (Menu, Pricing, Location, Opportunity)
✅ Print button works
✅ Upgrade button navigates to signup

---

## 📞 If You Need Help

If issues persist:
1. Check browser console for specific errors
2. Run diagnostic page and screenshot results
3. Verify Supabase edge function is deployed
4. Check Supabase logs for edge function errors

**All systems should be GREEN and ready for production!**
