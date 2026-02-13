# Calendly Setup Instructions - URGENT FIX NEEDED

## Problem
Your site is trying to load `https://calendly.com/on1on/15min` but this Calendly event doesn't exist or isn't public, causing "refused to connect" errors.

## Solution: Set Up Your Real Calendly Link

### Step 1: Create Calendly Account (5 minutes)

1. **Go to Calendly:** https://calendly.com/signup
2. **Sign up** with your email
3. **Choose username:** Try to get "on1on" if available, or use any username

### Step 2: Create Event Type (3 minutes)

1. **Click "Create"** in Calendly dashboard
2. **Select "Event Type"**
3. **Configure:**
   - Name: "15 Minute Demo"
   - Duration: 15 minutes
   - Description: "Free revenue analysis for your food truck"
4. **Set Availability:**
   - Choose which hours/days you're available
   - Set buffer times if needed
5. **Save**

### Step 3: Enable Embedding

1. **Go to Account Settings** (top right)
2. **Click "Integrations"** or "Embedding"
3. **Enable "Allow embedding"** if there's a toggle
4. **Copy your event URL** (looks like: `https://calendly.com/YOUR-USERNAME/15min`)

### Step 4: Update Your Site

**Update `.env` file:**
```bash
# Replace this line:
VITE_CALENDLY_URL=https://calendly.com/on1on/15min

# With YOUR actual Calendly URL:
VITE_CALENDLY_URL=https://calendly.com/YOUR-USERNAME/YOUR-EVENT-NAME
```

**Example:**
```bash
VITE_CALENDLY_URL=https://calendly.com/kaistats/demo
```

### Step 5: Rebuild and Deploy

```bash
npm run build
git add .env
git commit -m "Update Calendly URL to actual link"
git push origin main
```

Netlify will auto-deploy in 1-2 minutes.

---

## Alternative: Use Free Cal.com (Recommended)

Cal.com is a free, open-source alternative to Calendly:

1. **Sign up:** https://cal.com/signup
2. **Create event:** 15-minute meeting
3. **Get link:** `https://cal.com/YOUR-USERNAME/15min`
4. **Update code:** Replace Calendly with Cal.com widget

**Benefits:**
- Free forever
- Open source
- Better for developers
- No embedding restrictions

---

## Quick Test

After updating, test your link:
1. Open YOUR Calendly link in a new tab
2. Should show a calendar with available times
3. If it works in new tab, it will work embedded

---

## Webhook Setup (Do After Above)

Once your Calendly is working:

1. **Go to:** Calendly → Integrations → Webhooks
2. **Add webhook:**
   - URL: `https://qtvidboiibsercysvdhq.supabase.co/functions/v1/calendly-webhook`
   - Events: `invitee.created`, `invitee.canceled`
3. **Save**

---

## Current Status

- ❌ Calendly URL doesn't exist: `https://calendly.com/on1on/15min`
- ✅ Code is ready (CSS, error handling, fallbacks all working)
- ✅ Webhook endpoint ready
- ✅ Database configured
- **Action needed:** Set up YOUR Calendly account and update URL

---

## Need Help?

**Can't use Calendly?** Use the email fallback - it's already working:
- Users can click "Email Me the Link"
- They get a beautiful branded email
- You can manually send them a booking link

**Want different solution?** Let me know and I can integrate:
- Cal.com (free, open source)
- Acuity Scheduling
- SimplyBook.me
- Or build custom booking system
