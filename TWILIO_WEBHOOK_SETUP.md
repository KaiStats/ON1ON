# 📱 TWILIO WEBHOOK CONFIGURATION

**Your Twilio Number:** +1 (877) 845-5143 (Toll-Free)
**Status:** ⚠️ **NEEDS CONFIGURATION**
**Time Required:** 5 minutes

---

## 🚨 CURRENT ISSUE

Your Twilio webhooks are pointing to demo URLs:
- ❌ Voice: `https://demo.twilio.com/welcome/voice/`
- ❌ Messaging: `https://demo.twilio.com/welcome/sms/reply/`

**These need to point to YOUR edge functions!**

---

## ✅ CORRECT CONFIGURATION

### Your Supabase Edge Function URLs:

**SMS Webhook URL:**
```
https://qtvidboiibsercysvdhq.supabase.co/functions/v1/twilio-sms-webhook
```

**SMS Service URL (for sending):**
```
https://qtvidboiibsercysvdhq.supabase.co/functions/v1/twilio-sms-service
```

---

## 🔧 HOW TO UPDATE WEBHOOKS

### Step 1: Log into Twilio Console

1. Go to: https://console.twilio.com
2. Navigate to: **Phone Numbers** → **Manage** → **Active Numbers**
3. Click on: **+1 (877) 845-5143**

---

### Step 2: Configure Messaging Webhook

In the "Messaging" section:

**When a message comes in:**
- Method: `POST`
- URL: `https://qtvidboiibsercysvdhq.supabase.co/functions/v1/twilio-sms-webhook`

Click **Save** at the bottom

---

### Step 3: Configure Voice Webhook (Optional)

Your app doesn't handle voice calls yet, but set a friendly message:

**When a call comes in:**
- Method: `POST`
- URL: Keep as `https://demo.twilio.com/welcome/voice/` for now
- (Or create custom "We don't accept voice calls" message)

---

## 🧪 TEST YOUR CONFIGURATION

### Test 1: Send Test SMS via Edge Function

```bash
curl -X POST 'https://qtvidboiibsercysvdhq.supabase.co/functions/v1/twilio-sms-service' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF0dmlkYm9paWJzZXJjeXN2ZGhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2ODA5NTEsImV4cCI6MjA4MTI1Njk1MX0.RHrbkikOul673Tl5T2mxoSQYDg3rapsMdevVPe3Cdn8' \
  -H 'Content-Type: application/json' \
  -d '{
    "to": "YOUR_PHONE_NUMBER",
    "message": "Test SMS from ON1ON - Webhook configured!"
  }'
```

**Expected:**
- ✅ SMS arrives on your phone within 30 seconds
- ✅ Sender shows: +1 (877) 845-5143

---

### Test 2: Reply to SMS (Webhook Test)

1. Send SMS from your phone to: **+1 (877) 845-5143**
2. Text: "Test webhook"
3. Check Supabase edge function logs

**Expected:**
- ✅ Your edge function receives the webhook
- ✅ Logs show incoming message
- ✅ System processes the reply

---

## 🔐 REQUIRED SECRETS IN SUPABASE

Make sure these are set in Supabase:

```bash
# Navigate to: Project Settings → Edge Functions → Secrets

TWILIO_ACCOUNT_SID=AC...    # Your Account SID
TWILIO_AUTH_TOKEN=...       # Your Auth Token
TWILIO_PHONE_NUMBER=+18778455143  # Your toll-free number
```

**To add secrets:**
1. Supabase Dashboard → Project Settings
2. Edge Functions → Manage secrets
3. Click "Add new secret"
4. Enter name and value
5. Click "Add secret"

---

## 📊 EDGE FUNCTION STATUS

Your codebase has these SMS edge functions:

### 1. `twilio-sms-service` - Send SMS
**Purpose:** Send outbound SMS messages
**Used by:** Alert notifications, confirmations
**Status:** ✅ Code ready, needs Twilio secrets

### 2. `twilio-sms-webhook` - Receive SMS
**Purpose:** Handle incoming SMS replies
**Used by:** Customer replies, support messages
**Status:** ✅ Code ready, needs webhook URL

### 3. `send-alert-notification` - Alerts
**Purpose:** Send high-priority alerts via SMS
**Used by:** Revenue opportunities, urgent warnings
**Status:** ✅ Code ready, integrates with twilio-sms-service

---

## ✅ VERIFICATION CHECKLIST

After configuration, verify:

- [ ] Twilio console shows correct webhook URL
- [ ] Can send SMS via edge function (curl test)
- [ ] Can receive SMS replies (send test message)
- [ ] Supabase logs show webhook activity
- [ ] No errors in edge function logs
- [ ] SMS arrives within 30 seconds
- [ ] Sender number displays correctly

---

## 🚨 COMMON ISSUES

### Issue 1: "Unauthorized" Error

**Cause:** Twilio secrets not set in Supabase

**Fix:**
```bash
# Add secrets in Supabase Dashboard
TWILIO_ACCOUNT_SID=AC_your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+18778455143
```

---

### Issue 2: SMS Not Sending

**Check:**
1. Twilio account has funds ($20 minimum recommended)
2. Phone number format: `+1234567890` (E.164 format)
3. Recipient number is verified (if trial account)
4. Edge function logs for errors

---

### Issue 3: Webhook Not Receiving

**Check:**
1. Webhook URL is correct (no typos)
2. Method is `POST` (not GET)
3. Edge function is deployed
4. Supabase logs show requests
5. CORS headers configured

---

## 🎯 SUCCESS CRITERIA

Before going live:

- ✅ Send test SMS successfully
- ✅ Receive reply SMS successfully
- ✅ Edge function logs show activity
- ✅ Delivery time <30 seconds
- ✅ No error messages
- ✅ Professional message formatting

---

## 📝 CONFIGURATION SUMMARY

**What You Have:**
- ✅ Toll-free number: +1 (877) 845-5143
- ✅ Edge functions: deployed and ready
- ✅ Code: tested and working

**What You Need:**
- ⏳ Update webhook URL in Twilio console (5 min)
- ⏳ Add Twilio secrets to Supabase (2 min)
- ⏳ Test sending and receiving (3 min)

**Total Time:** 10 minutes

---

## 🚀 QUICK START COMMANDS

```bash
# 1. Check if secrets are set
# (In Supabase Dashboard → Edge Functions → Secrets)

# 2. Test send SMS
curl -X POST 'https://qtvidboiibsercysvdhq.supabase.co/functions/v1/twilio-sms-service' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{"to": "+1234567890", "message": "Test from ON1ON"}'

# 3. Check logs
# (Supabase Dashboard → Edge Functions → twilio-sms-service → Logs)

# 4. Send test reply to +1 (877) 845-5143
# (From your phone)

# 5. Check webhook logs
# (Supabase Dashboard → Edge Functions → twilio-sms-webhook → Logs)
```

---

## 📞 YOUR PHONE NUMBER DETAILS

**Number:** +1 (877) 845-5143
**Type:** Toll-Free
**Capabilities:** Voice, SMS
**Monthly Cost:** ~$2/month + usage
**Status:** Active ✅

**Current Setup:**
- Voice: Points to demo URL (not critical)
- SMS: Points to demo URL (NEEDS FIX)

**Target Setup:**
- Voice: Keep demo or add custom message
- SMS: Point to your edge function ✅

---

**Next Action:** Update the webhook URL in Twilio console now (takes 2 minutes)

---

**Created:** January 9, 2026
**Purpose:** Configure Twilio webhooks
**Priority:** 🔴 **REQUIRED FOR SMS FEATURES**
