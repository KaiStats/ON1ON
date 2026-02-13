# Calendly Integration Setup Guide

## The Issue

You're seeing the error: **"This Calendly URL is not valid"**

This happens because the Calendly event page doesn't exist yet. The app is trying to load:
```
https://calendly.com/YOUR-USERNAME/YOUR-EVENT-NAME
```

## Quick Fix Options

### Option 1: You HAVE a Calendly Account ✅

1. **Log into Calendly**: https://calendly.com/login

2. **Find or Create Your Event**:
   - Go to: https://calendly.com/event_types
   - Click on an existing event (like "15 Minute Meeting")
   - OR create a new one with the "Create" button

3. **Copy Your Calendly URL**:
   - Click on the event to open it
   - Your URL will look like: `https://calendly.com/your-username/15min`
   - Copy this exact URL

4. **Update Your .env File**:
   ```bash
   # Open your .env file and update this line:
   VITE_CALENDLY_URL=https://calendly.com/your-username/your-event-name
   ```

5. **Restart Your Dev Server**:
   ```bash
   # Stop the server (Ctrl+C) and restart:
   npm run dev
   ```

6. **Test the Integration**:
   - Visit your demo booking page
   - The Calendly widget should now load properly
   - Book a test appointment to verify everything works

---

### Option 2: You DON'T Have a Calendly Account Yet 🆕

**Step 1: Create Your Calendly Account**

1. Go to: https://calendly.com/signup
2. Sign up with your email
3. Complete the onboarding wizard

**Step 2: Create Your First Event**

1. Click "Create" → "Event Type"
2. Choose "One-on-One" (for individual demos)
3. Set up your event:
   - **Name**: "Demo Call" or "15 Minute Meeting"
   - **Duration**: 15 or 30 minutes
   - **Location**: Zoom, Google Meet, or Phone Call
   - **Availability**: Set your available hours

**Step 3: Customize Your Event (Optional but Recommended)**

1. **Branding**:
   - Add your logo
   - Set brand color to: `#00FF88` (matches your app)

2. **Questions**:
   - Ask for: Name, Email, Phone (optional)
   - Add custom question: "What's your main challenge?"

3. **Notifications**:
   - Enable email reminders for both parties
   - Set up calendar syncing

**Step 4: Get Your Calendly URL**

After creating your event:
1. Click on the event name
2. Copy your scheduling link
3. It will look like: `https://calendly.com/your-username/event-name`

**Step 5: Update Your App**

```bash
# 1. Open .env file in your project
# 2. Update this line with YOUR actual URL:
VITE_CALENDLY_URL=https://calendly.com/your-username/event-name

# 3. Restart your development server
npm run dev
```

---

## Verification Steps

After updating, verify everything works:

### 1. Check Environment Variable
```bash
# Run this in your project directory:
grep VITE_CALENDLY_URL .env

# Should output your actual Calendly URL:
# VITE_CALENDLY_URL=https://calendly.com/your-username/your-event
```

### 2. Test the Widget

1. Start your dev server: `npm run dev`
2. Navigate to the demo booking section on your landing page
3. The Calendly widget should load successfully
4. Try booking a test appointment

### 3. Check for Errors

Open browser console (F12) and look for:
- ✅ No "invalid URL" errors
- ✅ Calendly widget loads completely
- ✅ Calendar picker shows your availability

---

## Common Issues & Solutions

### Issue: "URL still not working"
**Solution**: Make sure you copied the FULL URL including `https://`

### Issue: "Widget shows but won't let me book"
**Solution**: Check your Calendly availability settings - you may not have any time slots available

### Issue: "Changes not reflecting"
**Solution**:
1. Clear browser cache
2. Restart dev server
3. Hard refresh page (Ctrl+Shift+R or Cmd+Shift+R)

### Issue: "Want to test without real bookings"
**Solution**:
1. Use Calendly's "Test mode" in settings
2. Or create a separate test event type

---

## Production Deployment

When deploying to Netlify or Vercel:

### Netlify
```bash
# Add environment variable in Netlify dashboard:
# Site settings → Environment variables → Add variable

VITE_CALENDLY_URL=https://calendly.com/your-username/your-event
```

### Vercel
```bash
# Add environment variable in Vercel dashboard:
# Project Settings → Environment Variables

VITE_CALENDLY_URL=https://calendly.com/your-username/your-event
```

---

## Advanced Configuration

### Multiple Event Types

If you want different event types for different pages:

```typescript
// In your component:
const DEMO_URL = "https://calendly.com/your-username/demo-15min";
const CONSULTATION_URL = "https://calendly.com/your-username/consultation-30min";
```

### Custom Styling

The app already applies your brand colors to Calendly:

```typescript
pageSettings={{
  primaryColor: '00ff88',  // Your brand green
  backgroundColor: 'ffffff',
  textColor: '1f2937'
}}
```

---

## Need Help?

1. **Calendly Support**: https://help.calendly.com
2. **Check Calendly Status**: https://status.calendly.com
3. **Test Your URL**: Visit your Calendly link directly in browser

---

## Checklist

- [ ] Created Calendly account
- [ ] Set up event type (15-30 min recommended)
- [ ] Configured availability hours
- [ ] Copied Calendly URL
- [ ] Updated `.env` file
- [ ] Restarted dev server
- [ ] Tested booking widget
- [ ] Verified email notifications work
- [ ] Added to production environment variables

✅ Once complete, your Calendly integration will be fully functional!
