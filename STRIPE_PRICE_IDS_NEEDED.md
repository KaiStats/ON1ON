# Stripe Price IDs Needed - Quick Reference

🎯 **Action Required:** Get these Price IDs from Stripe Dashboard

---

## 🔗 Stripe Dashboard Links

### Main Products Page:
https://dashboard.stripe.com/test/products

### Specific Product Pages (if already created):
- Starter: https://dashboard.stripe.com/test/products/[PRODUCT_ID]
- Pro: https://dashboard.stripe.com/test/products/[PRODUCT_ID]
- Enterprise: https://dashboard.stripe.com/test/products/[PRODUCT_ID]

---

## 📋 Checklist: Copy These IDs

Visit each product in your Stripe Dashboard and copy the Price IDs:

### Starter Tier
```bash
# Monthly Plan
VITE_STRIPE_PRICE_STARTER_MONTHLY=price_________________
VITE_STRIPE_STARTER_ID=prod_________________

# Annual Plan
VITE_STRIPE_PRICE_STARTER_ANNUAL=price_________________
```

### Pro Tier
```bash
# Monthly Plan
VITE_STRIPE_PRICE_PRO_MONTHLY=price_________________
VITE_STRIPE_PRO_ID=prod_________________

# Annual Plan
VITE_STRIPE_PRICE_PRO_ANNUAL=price_________________
```

### Enterprise Tier
```bash
# Monthly Plan
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=price_________________
VITE_STRIPE_ENTERPRISE_ID=prod_________________

# Annual Plan
VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL=price_________________
```

### Autopilot (Optional)
```bash
# Annual Plan Only
VITE_STRIPE_PRICE_AUTOPILOT_ANNUAL=price_________________
```

---

## 🎬 How to Find Price IDs

1. **Go to Stripe Dashboard:**
   https://dashboard.stripe.com/test/products

2. **Click on a Product** (e.g., "Starter")

3. **Look for the "Pricing" section**

4. **Each price will have:**
   - Name (e.g., "Monthly", "Annual")
   - Price ID starting with `price_`
   - Product ID starting with `prod_`

5. **Copy the ID** and paste into `.env` file

---

## 🚀 After Getting the IDs

1. **Update `.env` file** with real Price IDs

2. **Restart dev server:**
   ```bash
   npm run dev
   ```

3. **Test locally:**
   ```
   http://localhost:5173/env-check
   ```
   All variables should show GREEN

4. **Add to GitHub Secrets:**
   https://github.com/KaiStats/ON1ON/settings/secrets/actions

5. **Push to deploy:**
   ```bash
   git add .env
   git commit -m "Update Stripe Price IDs"
   git push origin main
   ```

6. **Verify production:**
   ```
   https://on1on.live/env-check
   ```

---

## 💡 What if Products Don't Exist Yet?

If you haven't created products in Stripe yet:

1. **Go to:** https://dashboard.stripe.com/test/products
2. **Click:** "Create product"
3. **Add product details:**
   - Name: "Starter", "Pro", or "Enterprise"
   - Description
4. **Add prices:**
   - Click "Add pricing"
   - Set Monthly price
   - Add another pricing option for Annual
5. **Save and copy the Price IDs**

---

## 📝 Example (What it looks like)

```bash
# Real example format (not actual working IDs)
VITE_STRIPE_PRICE_STARTER_MONTHLY=price_1QYZabcDEF123456789
VITE_STRIPE_PRICE_STARTER_ANNUAL=price_1XYZdefGHI987654321
VITE_STRIPE_STARTER_ID=prod_ABCxyz123456
```

---

## ✅ Verification

After updating, `/env-check` should show:
- **13/13 required variables: SET** ✅
- Green banner: "All Required Variables Set!"
- No red "MISSING" indicators

---

**Current Status:** 7/13 required variables need Stripe Price IDs
**Time Needed:** ~5 minutes to copy all IDs from Stripe Dashboard
