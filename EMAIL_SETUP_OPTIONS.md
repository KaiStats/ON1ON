# Email Setup Options for ON1ON.live

## Current Issue
Supabase's default email service has issues with deliverability. Users are seeing "Something went wrong" during signup because email confirmation is enabled but emails aren't being sent reliably.

---

## ✅ OPTION 1: Disable Email Confirmation (RECOMMENDED - FREE)

**Best for:** Getting users onboarded immediately, testing, MVP launch

### Steps:

1. **Go to Supabase Dashboard**
   - Navigate to: https://supabase.com/dashboard
   - Select your project: `ouxrrirwrdwoevwwtzxe`

2. **Disable Email Confirmation**
   - Go to: **Authentication** > **Providers** > **Email**
   - Find: **Confirm email**
   - Toggle: **OFF** (disabled)
   - Click: **Save**

3. **Test Signup**
   - Users can now create accounts instantly
   - No email verification required
   - Immediate access to dashboard

### Pros:
- ✅ FREE
- ✅ Instant user onboarding
- ✅ No setup required
- ✅ Works immediately
- ✅ No monthly costs

### Cons:
- ⚠️ Users can sign up with fake emails
- ⚠️ No email verification
- ⚠️ Potential for spam accounts (low risk for B2B SaaS)

### Recommended For:
- MVP/Beta launch
- Testing phase
- B2B applications (food truck operators)
- When you trust your user base

---

## 🔧 OPTION 2: Professional Email Service (PAID)

**Best for:** Production apps, enterprise customers, email marketing

### Recommended: Resend ($0-20/month)

**Why Resend?**
- Modern, developer-friendly API
- 3,000 emails/month FREE
- 100 emails/day FREE forever
- Excellent deliverability
- Built for developers
- Great documentation

**Pricing:**
- Free: 3,000 emails/month, 100/day limit
- Pro: $20/month for 50,000 emails/month

**Setup Steps:**

1. **Sign up for Resend**
   - Go to: https://resend.com
   - Create account
   - Verify your domain (or use Resend's domain for testing)

2. **Get API Key**
   - Dashboard > API Keys
   - Create new key
   - Copy the API key (starts with `re_`)

3. **Configure Supabase**
   - Supabase Dashboard > Project Settings > Auth
   - Scroll to "SMTP Settings"
   - Enable: **Enable Custom SMTP**

   ```
   Host: smtp.resend.com
   Port: 465 or 587
   Username: resend
   Password: [Your Resend API Key]
   Sender email: noreply@on1on.live
   Sender name: ON1ON
   ```

4. **Test**
   - Try signing up with your email
   - Check inbox for confirmation email

---

### Alternative: SendGrid ($0-20/month)

**Why SendGrid?**
- 100 free emails/day FOREVER
- Very reliable
- Used by Fortune 500 companies

**Pricing:**
- Free: 100 emails/day forever
- Essentials: $20/month for 100,000 emails/month

**Setup:**
Same as Resend, but use:
```
Host: smtp.sendgrid.net
Port: 587
Username: apikey
Password: [Your SendGrid API Key]
```

---

### Alternative: Mailgun ($0-35/month)

**Why Mailgun?**
- 5,000 free emails/month for 3 months
- Good for bulk emails
- Powerful API

**Pricing:**
- Trial: 5,000 free emails/month (3 months)
- Foundation: $35/month for 50,000 emails

---

## ❌ NOT Recommended: Google Workspace

**Why avoid?**
- Not designed for transactional emails
- Rate limits are very restrictive
- Can get your domain blacklisted
- Google may suspend your account
- $6/month per user (expensive)
- SMTP limits: 500-2,000 emails/day

**Use Google Workspace for:**
- Business email (your@on1on.live)
- Calendar, Drive, Docs
- NOT for app-generated emails

---

## 📊 Comparison Chart

| Service | Free Tier | Paid Cost | Deliverability | Setup Time |
|---------|-----------|-----------|----------------|------------|
| **No Email Confirm** | ✅ FREE | FREE | N/A | 2 minutes |
| **Resend** | 3,000/month | $20/month | ⭐⭐⭐⭐⭐ | 15 minutes |
| **SendGrid** | 100/day | $20/month | ⭐⭐⭐⭐⭐ | 15 minutes |
| **Mailgun** | 5,000 (trial) | $35/month | ⭐⭐⭐⭐ | 20 minutes |
| **Google Workspace** | None | $6/user/mo | ⭐⭐⭐ | 30 minutes |

---

## 💡 My Recommendation

### For RIGHT NOW (Launch):
**Disable email confirmation** (Option 1)
- Get users onboarded immediately
- Zero cost
- 2-minute setup
- Works perfectly for B2B SaaS

### For LATER (Scale):
**Add Resend** when you:
- Have 100+ users
- Need email marketing
- Want password reset emails
- Need professional emails

---

## 🚀 Quick Start (Recommended)

1. **Today:** Disable email confirmation in Supabase
2. **Test:** Sign up should work instantly
3. **Later:** Add Resend when you're ready to scale

This gets you live TODAY with zero cost, then you can add professional emails when you have revenue.

---

## 📧 Email Types You'll Need Eventually

1. **Transactional** (Resend/SendGrid)
   - Account confirmation
   - Password reset
   - Purchase receipts
   - Analysis complete notifications

2. **Marketing** (Different service)
   - Mailchimp, ConvertKit, or Loops
   - Newsletters
   - Product updates
   - Feature announcements

3. **Business Email** (Google Workspace)
   - support@on1on.live
   - hello@on1on.live
   - Your personal email

---

## Next Steps

Choose your path:
- [ ] **Option 1:** Disable email confirmation (2 minutes)
- [ ] **Option 2:** Set up Resend (15 minutes + $0-20/month)

Both work great. Option 1 is faster and free. Option 2 is more professional but can wait.
