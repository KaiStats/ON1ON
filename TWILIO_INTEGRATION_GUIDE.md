# Twilio SMS Integration Guide

## Overview

ON1ON.live now features comprehensive Twilio SMS integration that enables:

- **Phone Verification**: Secure SMS-based phone number verification with 6-digit codes
- **Smart Notifications**: Revenue alerts, event opportunities, permit reminders via SMS
- **Two-Way Communication**: Users can reply to SMS with commands (YES, NO, STATUS, HELP)
- **Intelligent Delivery**: Quiet hours, daily limits, and alert type preferences
- **Message Tracking**: Full history and delivery status for all SMS messages

## Architecture

### Database Tables

1. **`sms_preferences`** - User SMS settings
   - Phone verification status
   - Quiet hours configuration
   - Alert type preferences
   - Daily SMS limits

2. **`sms_messages`** - Complete SMS message log
   - Inbound and outbound messages
   - Twilio SID tracking
   - Delivery status
   - Error tracking

3. **`sms_quick_actions`** - User SMS command responses
   - Quick action types (YES, NO, STOP, etc.)
   - Action status and completion

### Edge Functions

1. **`twilio-sms-service`** (Authenticated)
   - Send SMS notifications
   - Phone verification code generation
   - Verification code validation
   - Resend verification codes

2. **`twilio-sms-webhook`** (Public - Twilio webhook)
   - Receive incoming SMS
   - Process user commands
   - Update alert statuses
   - Send automated replies

## Environment Variables

The following Twilio credentials are required (automatically configured in Supabase):

```bash
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

## SMS Commands

Users can reply to any SMS with:

- **YES** - Accept the opportunity/alert
- **NO** - Dismiss the alert
- **STATUS** - Check active alerts
- **HELP** - Get list of available commands
- **STOP** - Unsubscribe from SMS (can re-enable in settings)
- **START** - Re-subscribe to SMS alerts

## Phone Verification Flow

1. User enters phone number in Settings
2. System sends 6-digit verification code via SMS
3. Code expires in 10 minutes
4. Maximum 3 verification attempts
5. User enters code to complete verification
6. Phone marked as verified

## Notification Types

### Revenue Alerts
```
ON1ON Alert: Menu Items Underpriced
Revenue Impact: $770
Reply YES to accept or view dashboard:
https://on1on.live/dashboard
```

### Event Opportunities
```
ON1ON: Life is Beautiful application deadline Feb 15!
Expected Revenue: $10,500
Apply now to secure your spot. Reply YES for more info.
```

### Permit Reminders
```
🚨 URGENT: Health permit expires in 3 days!
Avoid $500 fine. Renew now:
https://on1on.live/dashboard
```

### Pricing Opportunities
```
ON1ON: Desert Tacos raised prices by 12%!
You can safely increase yours too.
Potential gain: $770/month
Reply YES to apply
```

## SMS Preferences

Users can configure:

- **Phone Number**: Verified phone for SMS delivery
- **SMS Enabled**: Master on/off toggle
- **Alert Types**: Choose which alerts to receive (revenue, event, permit, weather, pricing)
- **Quiet Hours**: No SMS during specified hours (default: 10 PM - 8 AM)
- **Daily Limit**: Max SMS per day (default: 10, range: 1-20)

## Developer Usage

### Send SMS from Code

```typescript
import { sendSMS, sendRevenueOpportunityAlert } from '../lib/smsService';

// Generic SMS
await sendSMS(userId, {
  alert_type: 'revenue',
  message: 'Your custom message',
  alert_id: 'optional-alert-id'
});

// Revenue opportunity
await sendRevenueOpportunityAlert(userId, {
  title: 'Menu Items Underpriced',
  impact: 770,
  alertId: 'alert-uuid'
});
```

### Check SMS Delivery Status

```typescript
import { getSMSStats, getSMSHistory } from '../lib/smsService';

// Get statistics
const stats = await getSMSStats(userId);
// Returns: { total, delivered, failed, today }

// Get message history
const history = await getSMSHistory(userId, 20);
// Returns last 20 SMS messages
```

## Twilio Webhook Configuration

Configure your Twilio phone number to send incoming SMS to:

```
https://[your-project].supabase.co/functions/v1/twilio-sms-webhook
```

**Method**: POST
**Webhook Type**: SMS
**No authentication required** (webhook validates phone number against database)

## Security Features

1. **Phone Verification**: Required before sending any SMS
2. **Rate Limiting**: Daily SMS limits per user
3. **Quiet Hours**: Respects user sleep schedules
4. **RLS Policies**: Row-level security on all tables
5. **Verification Expiry**: Codes expire in 10 minutes
6. **Attempt Limiting**: Max 3 verification attempts

## Testing

### Local Testing

1. Set up Twilio credentials in `.env`
2. Use Twilio test credentials for development
3. Test phone number: +15005550006 (always succeeds)

### Production Testing

1. Verify phone number in Settings
2. Enable SMS notifications
3. Configure alert preferences
4. Trigger test alert from dashboard
5. Reply with SMS commands
6. Check message history in settings

## Monitoring

Track SMS delivery in Supabase:

```sql
-- Check recent SMS
SELECT * FROM sms_messages
WHERE sent_at > NOW() - INTERVAL '24 hours'
ORDER BY sent_at DESC;

-- Check failed deliveries
SELECT * FROM sms_messages
WHERE status = 'failed'
ORDER BY sent_at DESC;

-- Daily SMS count by user
SELECT user_id, COUNT(*) as sms_count
FROM sms_messages
WHERE sent_at > CURRENT_DATE
GROUP BY user_id;
```

## Cost Optimization

- SMS limited to 10 per user per day (configurable)
- Quiet hours prevent unnecessary sends
- Users can disable specific alert types
- Verification codes expire to prevent abuse
- Failed messages logged for investigation

## Future Enhancements

- MMS support for photo sharing
- SMS scheduling for time-sensitive alerts
- Delivery receipts and read confirmations
- A/B testing different message formats
- SMS analytics dashboard
- Multi-language support
- Smart send time optimization based on user engagement

## Support

For issues or questions:
- Check Twilio logs at console.twilio.com
- Review Edge Function logs in Supabase
- Check `sms_messages` table for delivery status
- Verify environment variables are set correctly

---

**Last Updated**: January 2026
**Version**: 1.0.0
