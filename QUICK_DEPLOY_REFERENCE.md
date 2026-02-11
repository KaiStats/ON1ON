# 🚀 Quick Deploy Reference Card

**Keep this open during deployment!**

---

## 📋 Required Information

### Netlify Environment Variables (11 total)

```bash
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...

# Stripe
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
VITE_STRIPE_PRICE_FREE_MONTHLY=price_...
VITE_STRIPE_PRICE_STARTER_MONTHLY=price_...
VITE_STRIPE_PRICE_PROFESSIONAL_MONTHLY=price_...
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=price_...
VITE_STRIPE_PRICE_STARTER_ANNUAL=price_...
VITE_STRIPE_PRICE_PROFESSIONAL_ANNUAL=price_...
VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL=price_...

# App URLs
VITE_APP_URL=https://on1on.live
VITE_CALENDLY_URL=https://calendly.com/your-account/demo
```

### Supabase Secrets (5 total)

```bash
OPENAI_API_KEY=sk-proj-...
ANTHROPIC_API_KEY=sk-ant-...
TAVILY_API_KEY=tvly-...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

---

## 🔗 Important URLs

| Service | URL | Purpose |
|---------|-----|---------|
| **Netlify** | https://app.netlify.com | Deploy & host |
| **Supabase** | https://app.supabase.com | Database & auth |
| **Stripe** | https://dashboard.stripe.com | Payments |
| **Sentry** | https://sentry.io | Error tracking |
| **Plausible** | https://plausible.io | Analytics |
| **Better Uptime** | https://betteruptime.com | Monitoring |
| **GitHub Repo** | https://github.com/KaiStats/ON1ON | Source code |

---

## ⚡ Quick Commands

### Build & Deploy
```bash
npm run build              # Local build test
git push origin main       # Auto-deploys to Netlify
```

### Testing
```bash
npm run test              # Run unit tests
npm run test:e2e          # Run Playwright tests
npm run lint              # Check code quality
```

### Verification
```bash
# Test Stripe checkout
Card: 4242 4242 4242 4242
Expiry: Any future date
CVC: Any 3 digits

# Check security headers
https://securityheaders.com/?q=on1on.live

# Test page speed
https://pagespeed.web.dev/
```

---

## 🎯 Deployment Timeline

| Step | Time | Status |
|------|------|--------|
| 1. Netlify Setup | 30 min | ⏳ |
| 2. Supabase Config | 10 min | ⏳ |
| 3. Sentry Setup | 5 min | ⏳ |
| 4. Plausible Setup | 5 min | ⏳ |
| 5. Better Uptime | 5 min | ⏳ |
| 6. Verification | 45 min | ⏳ |
| **TOTAL** | **~2 hours** | |

---

## ✅ Critical Verification Steps

After deployment, verify THESE must work:

1. **Homepage:** https://on1on.live loads in < 3 sec
2. **Signup:** Create account successfully
3. **Login:** Log in with new account
4. **Payment:** Test checkout with 4242 card
5. **AI Scan:** Upload photo and get results
6. **Monitoring:** All 3 tools showing data

---

## 🆘 Emergency Troubleshooting

### Site Won't Load
```bash
1. Check Netlify deploy log
2. Verify DNS is pointing to Netlify
3. Wait 5 minutes for DNS propagation
4. Clear browser cache (Cmd+Shift+R)
```

### Auth Not Working
```bash
1. Check Supabase Auth URLs
2. Verify VITE_SUPABASE_* vars in Netlify
3. Check browser console for errors
```

### Payments Failing
```bash
1. Verify all VITE_STRIPE_PRICE_* are set
2. Check Stripe webhook is receiving events
3. Verify STRIPE_WEBHOOK_SECRET in Supabase
```

### AI Features Not Working
```bash
1. Check Supabase edge function logs
2. Verify API keys in Supabase secrets
3. Check OpenAI/Anthropic billing status
```

---

## 📊 Monitoring Dashboards

### Day 1 Checks (Every Hour)
- [ ] Better Uptime: Site is UP
- [ ] Sentry: No critical errors
- [ ] Netlify: Deploy successful
- [ ] Stripe: Webhooks receiving events

### Week 1 Checks (Daily)
- [ ] Plausible: Traffic trends
- [ ] Sentry: Error patterns
- [ ] Better Uptime: Response times
- [ ] Stripe: Payment success rate

---

## 🎉 Success Criteria

Your deployment is successful when:

✅ Site loads at https://on1on.live
✅ HTTPS is enabled (green lock icon)
✅ Signup/Login works
✅ Test payment completes
✅ AI scan returns results
✅ Sentry shows sessions
✅ Plausible shows pageviews
✅ Better Uptime shows UP
✅ No console errors
✅ Mobile responsive

---

## 📞 Support Links

- **Netlify Docs:** https://docs.netlify.com
- **Supabase Docs:** https://supabase.com/docs
- **Stripe Docs:** https://stripe.com/docs/webhooks
- **Sentry Setup:** https://docs.sentry.io/platforms/javascript/guides/react/
- **Plausible Script:** https://plausible.io/docs/plausible-script

---

## 💾 Save These for Reference

**Netlify Site ID:** ___________________
**Supabase Project ID:** ___________________
**Stripe Webhook ID:** ___________________
**Sentry Project ID:** ___________________
**Better Uptime Monitor ID:** ___________________

**Deployment Date:** ___________________
**Deployed By:** ___________________

---

**Ready to deploy? Open DEPLOY_NOW_GUIDE.md and let's go! 🚀**
