# Supabase Configuration for Email Confirmation

## Important: Update Your Supabase Settings

After deploying to Netlify, you need to configure your Supabase project settings:

### 1. Your Netlify URL
Your site is deployed at:
`https://on1on.live`

### 2. Configure Supabase Authentication

Go to your Supabase Dashboard:
https://supabase.com/dashboard/project/kbnmmxlmcnauhzgvxvsj

Navigate to: **Authentication** → **URL Configuration**

Update these settings:

#### Site URL:
```
https://on1on.live
```

#### Redirect URLs (Add these to the list):
```
https://on1on.live/login?confirmed=true
https://on1on.live/**
```

### 3. Enable Email Confirmation

In Supabase Dashboard:
- Go to **Authentication** → **Providers** → **Email**
- Make sure **"Confirm email"** is **ENABLED**
- Save the settings

### 4. Customize Email Template (Optional)

Go to: **Authentication** → **Email Templates** → **Confirm signup**

You can customize the email template if needed. The default template will work with the redirect URL configured above.

## How It Works

1. User signs up on your site
2. User sees message: "Check your email! We sent a confirmation link to [email]"
3. User clicks the confirmation link in their email
4. They're redirected to: `https://on1on.live/login?confirmed=true`
5. Login page shows: "✅ Email confirmed! You can now log in."
6. User logs in and accesses their dashboard

## Testing

After configuration:
1. Create a new account
2. Check the email inbox
3. Click the confirmation link
4. Verify you're redirected to the login page with confirmation message
5. Log in successfully

---

**Note:** The app automatically detects the site URL from `window.location.origin`, so it works in both local development and production.
