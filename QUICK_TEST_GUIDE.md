# ⚡ Quick Test Guide - 5 Minute Check

## 🎯 Essential Tests Only

### 1. Deploy to Netlify (2 minutes)
1. Download `dist/` folder
2. Go to https://app.netlify.com/drop
3. Drag folder
4. Get URL

### 2. Add Environment Variables (1 minute)
In Netlify → Site Settings → Environment variables:
```
VITE_SUPABASE_URL=https://ouxrrirwrdwoevwwtzxe.supabase.co
VITE_SUPABASE_ANON_KEY=[your-key]
VITE_ANTHROPIC_API_KEY=[your-key]
VITE_OPENAI_API_KEY=[your-key]
VITE_STRIPE_PUBLISHABLE_KEY=[your-key]
```
Then: Trigger deploy → Clear cache and deploy

### 3. Update Supabase (30 seconds)
Go to Supabase → Authentication → URL Configuration:
- Site URL: `https://[your-site].netlify.app`
- Add redirect: `https://[your-site].netlify.app/**`

### 4. Run Diagnostics (30 seconds)
Visit: `https://[your-site].netlify.app/diagnostic`
- Should show: 7/7 tests passing ✅
- If any fail, follow the hints shown

### 5. Test Core Flow (1 minute)
1. Click "Sign Up" → Create account
2. Click "Revenue Leak Auditor"
3. Upload 3 photos
4. Click "Start Analysis"
5. Wait for results
6. ✅ If results appear = ALL WORKING

---

## 🚨 If Something Breaks

### Diagnostic Page Shows Failures?
- Click on failed test for solution
- Most common: Missing env vars
- Fix: Add vars in Netlify + redeploy

### Images Won't Upload?
- Check Supabase → Storage → `images` bucket exists
- Check bucket is PUBLIC
- Check file is image type and < 10MB

### Analysis Gets Stuck?
- Check browser console (F12)
- Look for red error messages
- Most common: API key issue
- Anthropic key should work (has credits)

### Payment Doesn't Work?
- Use test card: `4242 4242 4242 4242`
- Check VITE_STRIPE_PUBLISHABLE_KEY is set
- Check it starts with `pk_test_`

---

## ✅ Success = These All Work

- [ ] Landing page loads
- [ ] Sign up works
- [ ] Login works
- [ ] Dashboard shows
- [ ] Images upload
- [ ] Analysis completes
- [ ] Results display
- [ ] Payment opens

**If all checked = READY FOR PRODUCTION** 🚀

---

## 🔗 Full Documentation

For comprehensive testing:
- **TESTING_SUMMARY.md** - Complete 35+ point checklist
- **DEPLOYMENT_CHECKLIST.md** - Full deployment guide
- **/diagnostic** - Automated health checks
- **/button-test** - Interactive UI testing

---

**Current Status:** ✅ Built and ready to deploy
**Deploy to:** https://app.netlify.com/drop
**Then test at:** `[your-url]/diagnostic`
