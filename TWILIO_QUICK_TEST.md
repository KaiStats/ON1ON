# 🚀 ON1ON Twilio SMS - Quick Test Guide

**Status:** Ready for Testing
**Priority:** LAUNCH BLOCKER - Must pass before beta

---

## ⚡ 5-MINUTE QUICK TEST

### Step 1: Check Twilio Credentials (2 min)

Go to Supabase Dashboard → Edge Functions → Secrets

**Required Secrets:**
- ✅ `TWILIO_ACCOUNT_SID` (starts with AC...)
- ✅ `TWILIO_AUTH_TOKEN` (32 characters)
- ✅ `TWILIO_PHONE_NUMBER` (format: +1XXXXXXXXXX)

**If missing:** Add them NOW from https://console.twilio.com

---

### Step 2: Send Test SMS (1 min)

**Option A: Use Test HTML Page**
1. Open `test-twilio-system.html` in browser
2. Enter your phone number: `+17252731842`
3. Click "Send Test SMS"
4. Check your phone (arrives in 30 seconds)

**Option B: Use cURL**
```bash
curl -X POST \
  https://qtvidboiibsercysvdhq.supabase.co/functions/v1/test-twilio \
  -H "Authorization: Bearer YOUR_SUPABASE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "+17252731842",
    "message": "TEST: ON1ON SMS working!"
  }'
```

**Expected:** SMS arrives on your phone within 30 seconds

---

### Step 3: Configure Webhook (1 min)

1. Go to https://console.twilio.com/us1/develop/phone-numbers/manage/incoming
2. Click your phone number
3. Under "Messaging Configuration", set:
   - **A MESSAGE COMES IN:** `https://qtvidboiibsercysvdhq.supabase.co/functions/v1/twilio-sms-webhook`
   - **Method:** HTTP POST
4. Click "Save"

---

### Step 4: Test Incoming SMS (1 min)

Send these texts to your Twilio number:

| Send | Expected Response |
|------|-------------------|
| `HELP` | Commands list |
| `STATUS` | Active alerts count |

**If you get a response:** ✅ Webhook working!

---

## 🚦 LAUNCH DECISION: GO/NO-GO

Answer these 5 questions:

1. ☐ **Can I send SMS to my phone?** (Step 2 passed)
2. ☐ **Is webhook configured?** (Step 3 completed)
3. ☐ **Do I have $50+ Twilio credit?** (Check console)
4. ☐ **Is phone number production-ready?** (Not trial)
5. ☐ **Does HELP command work?** (Step 4 passed)

**IF ALL CHECKED:** ✅ GO FOR LAUNCH
**IF ANY UNCHECKED:** ❌ BLOCKER - Fix before beta

---

## 📞 TWILIO ACCOUNT CHECKLIST

**Quick Check:** https://console.twilio.com/us1/billing

- ☐ Account upgraded (not trial)
- ☐ Balance > $50 (500-1000 SMS)
- ☐ Auto-recharge enabled
- ☐ Billing alert at $10 remaining
- ☐ Phone number verified and active

**Trial Account Limitation:** Can ONLY send to verified phone numbers. MUST upgrade for beta!

---

## 🧪 DETAILED TESTING (Optional - 15 min)

### Test All SMS Commands:

Send to your Twilio number:

```
1. HELP → Get commands
2. STOP → Unsubscribe
3. START → Re-subscribe
4. STATUS → Check alerts
5. YES → Accept alert (needs active alert)
6. NO → Dismiss alert (needs active alert)
```

### Test Alert Triggers:

```sql
-- Create test alert in Supabase SQL Editor
INSERT INTO ai_revenue_alerts (
  user_id,
  alert_type,
  title,
  message,
  impact_amount,
  status
) VALUES (
  'YOUR_USER_ID',
  'revenue',
  'Test Revenue Alert',
  'This is a test alert to trigger SMS',
  2500,
  'new'
);
```

Then trigger SMS send from your app.

### Test Rate Limiting:

```sql
-- Check rate limit status
SELECT
  phone_number,
  max_daily_sms,
  daily_sms_count,
  sms_enabled
FROM sms_preferences
WHERE user_id = 'YOUR_USER_ID';
```

Try sending 11 SMS in one day - 11th should be blocked.

---

## ❌ COMMON ERRORS & FIXES

### Error: "Twilio credentials not configured"
**Fix:** Add secrets to Edge Functions in Supabase dashboard

### Error: "Phone not verified"
**Fix:** User must verify phone via SMS verification flow in app

### Error: "SMS disabled"
**Fix:** User has opted out - they need to text START or enable in settings

### Error: 401 Unauthorized
**Fix:** Provide valid Supabase auth token (get from browser console after login)

### Error: Trial account can't send
**Fix:** Upgrade Twilio account to paid plan

---

## 📊 VERIFY IN DATABASE

```sql
-- Check recent SMS
SELECT * FROM sms_messages
ORDER BY created_at DESC
LIMIT 10;

-- Check user preferences
SELECT * FROM sms_preferences
WHERE phone_verified = true;

-- Check SMS stats
SELECT
  direction,
  status,
  COUNT(*) as count
FROM sms_messages
GROUP BY direction, status;
```

---

## 🎯 SUCCESS CRITERIA

**Before launching beta, verify:**

✅ Test SMS arrives on your phone
✅ Webhook responds to HELP command
✅ Database logs all SMS sent
✅ Rate limiting prevents 11th SMS per day
✅ STOP command disables SMS
✅ START command re-enables SMS
✅ Twilio account has sufficient credit
✅ Phone number is production-ready

**All checked?** ✅ **LAUNCH READY!**

---

## 📱 SUPPORT CONTACTS

**Twilio Support:** https://support.twilio.com
**Supabase Support:** https://supabase.com/support
**Your Support Phone:** +17252731842

---

**Last Updated:** January 9, 2026
**Test Status:** Ready for execution
**Estimated Test Time:** 5 minutes for quick test, 15 minutes for complete test
