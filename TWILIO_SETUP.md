# Twilio Setup Instructions

## Quick Start

### 1. Create Twilio Account

1. Go to [twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Sign up for a free account
3. Verify your email and phone number

### 2. Get Your Credentials

1. Go to [Twilio Console](https://console.twilio.com/)
2. Find your **Account SID** and **Auth Token** on the dashboard
3. Note these down - you'll need them

### 3. Get a Phone Number

1. In Twilio Console, go to **Phone Numbers** → **Buy a number**
2. Choose a number with SMS capabilities
3. Purchase the number (free with trial account)
4. Note the phone number (format: +1234567890)

### 4. Configure Supabase Environment Variables

The following environment variables are automatically configured in your Supabase project:

- `TWILIO_ACCOUNT_SID` - Your Twilio Account SID
- `TWILIO_AUTH_TOKEN` - Your Twilio Auth Token
- `TWILIO_PHONE_NUMBER` - Your Twilio phone number

**Note**: These are managed automatically. No manual configuration needed.

### 5. Configure Webhook

1. Go to Twilio Console → **Phone Numbers** → **Manage** → **Active Numbers**
2. Click on your phone number
3. Scroll to **Messaging Configuration**
4. Under "A message comes in":
   - Webhook URL: `https://[your-project-ref].supabase.co/functions/v1/twilio-sms-webhook`
   - HTTP Method: `POST`
5. Click **Save**

### 6. Test the Integration

1. Log into ON1ON.live
2. Go to **Settings** → **Notifications**
3. Scroll to **SMS Notifications (Advanced)**
4. Enter your phone number (with country code, e.g., +12345678900)
5. Click **Send Code**
6. Check your phone for the 6-digit code
7. Enter the code and click **Verify**
8. Enable SMS notifications
9. Configure your alert preferences

### 7. Test Two-Way SMS

Send a text to your Twilio number:
- **HELP** - Get list of commands
- **STATUS** - Check your active alerts

You should receive an automated reply!

## Troubleshooting

### SMS Not Sending

1. Check Twilio Console → Messaging → Logs
2. Verify your environment variables are set
3. Check that your phone number has SMS capabilities
4. Verify your account has sufficient balance (trial accounts are limited)

### Webhook Not Working

1. Check Supabase Edge Function logs
2. Verify webhook URL is correct in Twilio
3. Make sure webhook is set to POST method
4. Check that the function is deployed: `supabase functions list`

### Phone Verification Failing

1. Use international format: +[country code][number]
2. Check for typos in phone number
3. Ensure you're not exceeding rate limits
4. Try requesting a new code

## Trial Account Limitations

Twilio trial accounts have some restrictions:

- Can only send SMS to verified phone numbers
- Messages include trial account disclaimer
- Limited free credits (~$15)
- Need to verify recipient numbers in Twilio Console

**To remove limitations**: Upgrade to a paid account

## Testing with Trial Account

1. Add test numbers in Twilio Console → **Phone Numbers** → **Verified Caller IDs**
2. Verify each phone number
3. Now you can send SMS to those numbers

## Production Deployment

Before going live:

1. ✅ Upgrade Twilio account to paid
2. ✅ Remove trial account message
3. ✅ Set up billing alerts
4. ✅ Configure SMS rate limits
5. ✅ Enable message archiving
6. ✅ Set up error monitoring
7. ✅ Test with multiple phone numbers

## Cost Estimation

**Twilio SMS Pricing** (as of 2024):
- Outbound SMS: $0.0079 per message (US)
- Inbound SMS: $0.0079 per message (US)
- Phone number: $1.15/month

**Example monthly cost for 100 users**:
- Average 5 SMS per user per month: 500 messages
- Outbound cost: 500 × $0.0079 = $3.95
- Inbound cost: ~100 × $0.0079 = $0.79
- Phone number: $1.15
- **Total: ~$6/month**

## SMS Best Practices

1. **Keep messages under 160 characters** - Longer messages split into multiple segments
2. **Use clear CTAs** - Make actions obvious (Reply YES/NO)
3. **Respect quiet hours** - Default 10 PM - 8 AM
4. **Limit frequency** - Max 10 per day per user
5. **Provide opt-out** - Always allow STOP command
6. **Include brand name** - Start messages with "ON1ON:"
7. **Add value** - Only send high-priority, actionable alerts

## Compliance

### TCPA Compliance
- Users must opt-in to receive SMS
- Provide clear opt-out mechanism (STOP)
- Honor opt-out requests immediately
- Don't send marketing messages without explicit consent

### GDPR Compliance
- Store phone numbers securely
- Allow users to delete their data
- Provide data export functionality
- Document retention policies

## Support

- **Twilio Docs**: [twilio.com/docs](https://www.twilio.com/docs)
- **Twilio Support**: [support.twilio.com](https://support.twilio.com)
- **Supabase Docs**: [supabase.com/docs](https://supabase.com/docs)

---

**Need Help?**
Check the main integration guide: [TWILIO_INTEGRATION_GUIDE.md](./TWILIO_INTEGRATION_GUIDE.md)
