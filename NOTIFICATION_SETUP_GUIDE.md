# SendGrid & OneSignal Setup Guide for ON1ON.live

This guide walks you through setting up email notifications (SendGrid) and push notifications (OneSignal) for your S.I. alert system.

---

## Part 1: SendGrid Setup (Email Notifications)

### Step 1: Create SendGrid Account

1. Go to [https://signup.sendgrid.com/](https://signup.sendgrid.com/)
2. Sign up for a free account (100 emails/day free forever)
3. Verify your email address
4. Complete the account setup wizard

### Step 2: Verify Your Domain (on1on.live)

1. In SendGrid dashboard, go to **Settings** > **Sender Authentication**
2. Click **Authenticate Your Domain**
3. Select your DNS provider (likely Netlify or wherever your domain is hosted)
4. Enter domain: `on1on.live`
5. SendGrid will provide DNS records to add:
   - **CNAME records** (usually 3-5 records)
   - Example records you'll need to add:
     ```
     Type: CNAME
     Host: s1._domainkey
     Value: s1.domainkey.u12345.wl.sendgrid.net

     Type: CNAME
     Host: s2._domainkey
     Value: s2.domainkey.u12345.wl.sendgrid.net
     ```

6. Add these DNS records to your domain provider:
   - **If using Netlify**: Go to Netlify > Your site > Domain settings > DNS records
   - **If using another provider**: Go to your DNS management panel

7. Return to SendGrid and click **Verify** (may take 24-48 hours for DNS propagation)

### Step 3: Create API Key

1. In SendGrid dashboard, go to **Settings** > **API Keys**
2. Click **Create API Key**
3. Name it: `ON1ON-Production`
4. Select **Full Access** (or Restricted Access with Mail Send permissions)
5. Click **Create & View**
6. **COPY THE API KEY NOW** (you won't see it again!)
   - It looks like: `SG.xxxxxxxxxxxxxxxx.yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy`

### Step 4: Verify Sender Email

1. Go to **Settings** > **Sender Authentication** > **Single Sender Verification**
2. Click **Create New Sender**
3. Fill in:
   - **From Name**: `ON1ON Alerts`
   - **From Email Address**: `alerts@on1on.live`
   - **Reply To**: Your actual email (e.g., `support@on1on.live`)
   - **Company Address**: Your business address
4. Click **Save**
5. Check your email (`alerts@on1on.live`) and verify the sender

### Step 5: Add API Key to Supabase

1. Open your Supabase project: [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your ON1ON project
3. Go to **Project Settings** > **Edge Functions** > **Secrets**
4. Click **Add secret**
5. Enter:
   - **Name**: `SENDGRID_API_KEY`
   - **Value**: Paste your SendGrid API key (SG.xxxxxx...)
6. Click **Save**

---

## Part 2: OneSignal Setup (Push Notifications)

### Step 1: Create OneSignal Account

1. Go to [https://onesignal.com/](https://onesignal.com/)
2. Click **Get Started Free**
3. Sign up (free for up to 10,000 subscribers)
4. Verify your email

### Step 2: Create Web App

1. In OneSignal dashboard, click **New App/Website**
2. Name it: `ON1ON Live`
3. Select **Web** as the platform
4. Click **Next: Configure Your Platform**

### Step 3: Configure Web Push

1. **Choose Integration**: Select **Typical Site**
2. **Site Setup**:
   - **Site Name**: `ON1ON.live`
   - **Site URL**: `https://on1on.live`
   - **Auto Resubscribe**: Toggle ON
   - **Default Notification Icon URL**: Upload your logo or use:
     ```
     https://on1on.live/icon-512x512.png
     ```
3. Click **Save**

### Step 4: Permission Prompt Setup

1. **Choose Prompt Type**: Select **Slide Prompt** (recommended)
2. **Customize Prompt**:
   - **Action Message**: "Get instant alerts for revenue opportunities!"
   - **Accept Button**: "Yes, notify me"
   - **Cancel Button**: "Not now"
3. Click **Save**

### Step 5: Get API Keys

1. In OneSignal dashboard, go to **Settings** > **Keys & IDs**
2. You'll see:
   - **App ID**: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`
   - **REST API Key**: `YourRestApiKeyHere`
3. **COPY BOTH** - you'll need them

### Step 6: Add API Keys to Supabase

1. Back in Supabase project: **Project Settings** > **Edge Functions** > **Secrets**
2. Add first secret:
   - **Name**: `ONESIGNAL_APP_ID`
   - **Value**: Paste your OneSignal App ID
3. Add second secret:
   - **Name**: `ONESIGNAL_API_KEY`
   - **Value**: Paste your OneSignal REST API Key

### Step 7: Add OneSignal SDK to ON1ON.live

You'll need to add OneSignal's JavaScript SDK to your website. I'll create this file for you next.

---

## Part 3: Testing Your Setup

### Test SendGrid Email

1. Go to SendGrid dashboard
2. Navigate to **Email API** > **Dynamic Templates** (optional) or **Single Sends**
3. Click **Create Single Send** to send a test email
4. Send to your email address
5. Verify it arrives in your inbox

### Test OneSignal Push

1. In OneSignal dashboard, go to **Messages** > **New Push**
2. Click **New Message**
3. Add message:
   - **Title**: "Test Alert"
   - **Message**: "Your S.I. system is working!"
4. **Send to**: Select **Test Users** or **All Subscribers**
5. Click **Review** > **Send Message**
6. Check your browser for the notification

---

## Part 4: Verify Environment Variables

After adding secrets to Supabase, your Edge Functions will have access to:

```
SENDGRID_API_KEY=SG.xxxxxx...
ONESIGNAL_APP_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
ONESIGNAL_API_KEY=YourRestApiKeyHere
```

These are automatically available to your deployed Edge Functions. No additional configuration needed!

---

## Part 5: Deploy Updated Functions

Once you've completed the above steps, I'll update the Edge Functions to use these services. The commented code will be activated.

---

## Troubleshooting

### SendGrid Issues

**Emails not sending?**
- Check API key is correct in Supabase secrets
- Verify sender email is authenticated
- Check SendGrid Activity Feed for errors

**Emails going to spam?**
- Complete domain authentication (DKIM/SPF)
- Build sender reputation gradually
- Avoid spam trigger words

### OneSignal Issues

**Push notifications not showing?**
- Check browser notification permissions
- Verify App ID and API Key are correct
- Make sure HTTPS is enabled (required for web push)
- Check OneSignal dashboard for delivery stats

**Users not subscribing?**
- Prompt may be blocked by browser
- User denied notifications previously
- Try the native browser prompt instead of slide prompt

---

## Cost Summary

### SendGrid
- **Free**: 100 emails/day forever
- **Essentials**: $19.95/month for 50,000 emails
- **Pro**: $89.95/month for 100,000 emails

### OneSignal
- **Free**: 10,000 subscribers, unlimited notifications
- **Growth**: $9/month for 30,000 subscribers
- **Professional**: $99/month for 100,000 subscribers

**Recommendation**: Start with free tiers. You won't hit limits until you have thousands of users.

---

## Ready to Proceed?

Once you complete these steps and confirm you have:

1. ✅ SendGrid API key added to Supabase secrets
2. ✅ SendGrid sender email verified
3. ✅ OneSignal App ID and API Key added to Supabase secrets
4. ✅ OneSignal web app configured

Let me know and I'll:
1. Update the Edge Function to activate email/push notifications
2. Add OneSignal SDK to your frontend
3. Redeploy all functions
4. Create a test notification you can trigger

---

## Questions?

Common questions:

**Q: Can I use a different email service instead of SendGrid?**
A: Yes! Alternatives: AWS SES, Postmark, Mailgun, Resend. Let me know which you prefer.

**Q: Do I need both email and push?**
A: No, but using both ensures users never miss opportunities. Email = backup if they miss push notification.

**Q: How do I customize notification templates?**
A: After setup, I'll show you how to customize the message templates in the Edge Functions.

**Q: Can users opt-out?**
A: Yes, they can control notification preferences in their user settings (we'll add this to the S.I. Dashboard).
