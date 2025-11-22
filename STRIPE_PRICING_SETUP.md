# Stripe Pricing Setup Guide

## New Value-Based Subscription Pricing

ON1ON.live has been updated to use a value-based subscription model with tiered pricing.

---

## 📊 Pricing Tiers

### Tier 1: Starter - $97/month or $997/year
**Target:** New operators and single trucks
**Value Pitch:** "Pay for itself with one event optimization"

**Features:**
- 1 Revenue Leak Audit per month
- Basic permit prediction
- Access to Vegas event calendar
- Email support
- Free SymbioComp Dashboard

---

### Tier 2: Growth - $197/month or $1,997/year ⭐ MOST POPULAR
**Target:** Established operators
**Value Pitch:** "Recover $8K-$14K in first audit alone"

**Features:**
- 3 Revenue Leak Audits per month
- Unlimited permit predictions
- Priority event opportunities
- Seasonal optimization recommendations
- Chat support
- Quarterly business review
- Free SymbioComp Dashboard

---

### Tier 3: Enterprise - $497/month or $4,997/year
**Target:** Multi-truck operations
**Value Pitch:** "Scale your operation with data-driven intelligence"

**Features:**
- Unlimited audits across all trucks
- Custom event blueprint planning
- Dedicated success manager
- White-glove compliance support
- API access for integrations
- Monthly strategy calls
- Free SymbioComp Dashboard

---

### One-Time Deep Audit - $497
**Target:** Non-subscribers or special situations

**Features:**
- Comprehensive one-time analysis
- 30-day implementation support
- Executive summary report

---

## 🔧 Required Stripe Setup

### Step 1: Create Products in Stripe Dashboard

Go to Stripe Dashboard > Products and create the following:

#### Product 1: ON1ON Starter Plan
- **Monthly Price:** $97
- **Annual Price:** $997 (15% savings)
- **Billing:** Recurring
- **Copy Price ID** after creation

#### Product 2: ON1ON Growth Plan
- **Monthly Price:** $197
- **Annual Price:** $1,997 (15% savings)
- **Billing:** Recurring
- **Copy Price ID** after creation

#### Product 3: ON1ON Enterprise Plan
- **Monthly Price:** $497
- **Annual Price:** $4,997 (15% savings)
- **Billing:** Recurring
- **Copy Price ID** after creation

#### Product 4: Deep Revenue Audit
- **One-Time Price:** $497
- **Billing:** One-time payment
- **Copy Price ID** after creation

---

### Step 2: Update Environment Variables

Update your `.env` file with the actual Stripe Price IDs:

```bash
# Replace these PLACEHOLDERs with actual Price IDs from Stripe
VITE_STRIPE_PRICE_STARTER_MONTHLY=price_1xxxxxx
VITE_STRIPE_PRICE_STARTER_ANNUAL=price_1xxxxxx
VITE_STRIPE_PRICE_GROWTH_MONTHLY=price_1xxxxxx
VITE_STRIPE_PRICE_GROWTH_ANNUAL=price_1xxxxxx
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=price_1xxxxxx
VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL=price_1xxxxxx
VITE_STRIPE_PRICE_DEEP_AUDIT=price_1xxxxxx
```

---

### Step 3: Update Netlify Environment Variables

Go to Netlify Dashboard > Site Settings > Environment Variables and add:

```
VITE_STRIPE_PRICE_STARTER_MONTHLY
VITE_STRIPE_PRICE_STARTER_ANNUAL
VITE_STRIPE_PRICE_GROWTH_MONTHLY
VITE_STRIPE_PRICE_GROWTH_ANNUAL
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY
VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL
VITE_STRIPE_PRICE_DEEP_AUDIT
```

---

## 💾 Database Schema

The subscription system uses these tables:

### `subscriptions`
Stores user subscription data including tier, billing period, and Stripe IDs.

### `subscription_usage`
Tracks monthly usage limits:
- **Starter:** 1 audit/month
- **Growth:** 3 audits/month
- **Enterprise:** Unlimited audits

---

## 🎯 Value Proposition

**10:1 Value-to-Price Ratio**
- Average revenue recovery: $8K-$14K per audit
- Starter ROI: 10-14x on monthly, 80-140x on annual
- Growth ROI: 4-7x on monthly, 40-70x on annual
- Enterprise ROI: 1.6-2.8x on monthly, 16-28x on annual

---

## 🚀 Next Steps

1. **Create Stripe Products** - Set up all products and pricing in Stripe Dashboard
2. **Copy Price IDs** - Update `.env` with actual Stripe Price IDs
3. **Update Netlify** - Add environment variables to Netlify
4. **Test Checkout** - Test subscription flows in test mode
5. **Go Live** - Switch to live Stripe keys when ready

---

## 📝 Implementation Notes

- ✅ PricingSection component updated with new tiers
- ✅ Database schema created with RLS policies
- ✅ Usage tracking system implemented
- ✅ Subscription indexes added for performance
- ⏳ Stripe webhook handler (needs update for subscriptions)
- ⏳ Dashboard usage display (needs implementation)
- ⏳ Checkout flow (needs update for subscriptions)

---

## 🔐 Security

- All Stripe operations use server-side Edge Functions
- API keys never exposed in frontend
- RLS policies enforce user data isolation
- Subscription status validated on every request

---

## 💡 Tips

- Annual pricing offers 15% savings to encourage yearly subscriptions
- Growth tier is marked as "MOST POPULAR" to anchor pricing
- Deep Audit at $497 is a high-ticket one-time option
- Free SymbioComp Dashboard included with all plans
- 30-Day Money-Back Guarantee: "If S.I. doesn't find at least 10x your investment in savings, full refund"
