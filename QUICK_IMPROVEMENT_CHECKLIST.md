# Quick Win Checklist - Get to 8.5/10 This Week

## Day 1: Error Monitoring & Alerts (5 hours)

- [ ] **Install Sentry** (15 min)
  ```bash
  npm install @sentry/react @sentry/tracing
  ```

- [ ] **Configure Sentry** (15 min)
  - Add VITE_SENTRY_DSN to .env
  - Initialize in main.tsx
  - Test error capture

- [ ] **Replace alerts in Dashboard.tsx** (1 hour)
  - Line 174: Apply recommendation success
  - Line 178: Apply recommendation error
  - Line 245: Complete first scan
  - Line 250: Photos uploaded
  - Line 253: Revenue data saved
  - Line 256: Photos updated

- [ ] **Replace alerts in Settings.tsx** (1.5 hours)
  - Line 121: Profile update error
  - Line 163: Billing portal error
  - Line 177: Integration disconnected
  - Lines 185-189: Integration waitlist
  - Line 248: Data exported
  - Line 251: Export error
  - Line 268: Account deleted
  - Line 271: Delete error

- [ ] **Replace alerts in Billing.tsx** (15 min)
  - Line 56: Portal error

- [ ] **Replace alerts in AIAdvisor.tsx** (30 min)
  - Alert update errors

- [ ] **Replace alerts in Referrals.tsx** (30 min)
  - Payout request messages

- [ ] **Test all toast notifications** (30 min)

---

## Day 2: Timeout & Security (4 hours)

- [ ] **Create timeout utility** (30 min)
  ```typescript
  // src/lib/timeout.ts
  export async function withTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number = 30000
  ): Promise<T>
  ```

- [ ] **Add AI analysis timeout** (30 min)
  - Update RevenueScan.tsx
  - Add loading progress indicator
  - Test timeout behavior

- [ ] **Create PasswordStrengthMeter component** (1 hour)
  - Visual strength indicator
  - Requirement checklist
  - Real-time validation

- [ ] **Add to SignUp page** (30 min)
  - Import component
  - Wire up to password field
  - Test all strength levels

- [ ] **Add to ResetPassword page** (30 min)
  - Same as SignUp

- [ ] **Add subscription check before deletion** (1 hour)
  - Update Settings.tsx handleDeleteAccount
  - Query active subscriptions
  - Show clear error message
  - Test with active subscription

---

## Day 3-4: Rate Limiting & Performance (8 hours)

- [ ] **Create rate limit tracking table** (30 min)
  ```sql
  CREATE TABLE api_rate_limits (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id),
    endpoint text NOT NULL,
    request_count integer DEFAULT 1,
    window_start timestamptz DEFAULT now(),
    created_at timestamptz DEFAULT now()
  );
  ```

- [ ] **Implement client-side rate limiting** (2 hours)
  - Use existing src/lib/rateLimit.ts
  - Add to RevenueScan.tsx (AI analysis)
  - Add to AIAdvisor.tsx (chat)
  - Show friendly error messages

- [ ] **Add edge function rate limiting** (2 hours)
  - Update ai-revenue-analysis function
  - Check database for recent requests
  - Return 429 status when exceeded
  - Add reset time in response

- [ ] **Code split large routes** (2 hours)
  - Lazy load Analytics
  - Lazy load Settings  
  - Lazy load Billing
  - Add loading fallbacks
  - Test bundle sizes

- [ ] **Dynamic import heavy components** (1 hour)
  - ComprehensiveAppAudit
  - AutopilotDashboard
  - CompetitiveAlert

- [ ] **Run production build and verify** (30 min)
  ```bash
  npm run build
  # Check dist/assets for bundle sizes
  # Main bundle should be <200KB gzipped
  ```

---

## Testing Checklist

After each day, test:

- [ ] **Functionality**
  - All features still work
  - No regressions introduced
  - Error states handled gracefully

- [ ] **Performance**
  - Page load times acceptable
  - No layout shift
  - Smooth interactions

- [ ] **Mobile**
  - Responsive design intact
  - Touch targets work
  - No horizontal scroll

- [ ] **Build**
  - `npm run build` succeeds
  - No TypeScript errors
  - Bundle sizes reasonable

---

## Success Metrics

**Target: 8.5/10 by end of Day 4**

| Metric | Before | After |
|--------|--------|-------|
| Error visibility | None | Full (Sentry) |
| Alert() usage | 20 | 0 |
| AI timeout protection | No | 30s limit |
| Password guidance | No | Visual meter |
| Rate limiting | No | 5 req/min |
| Subscription safety | No | Pre-delete check |
| Main bundle size | 180KB | <150KB |
| Overall score | 7.5/10 | 8.5/10 |

---

## Notes

- Don't deploy until all tests pass
- Test error monitoring with deliberate errors
- Verify toast notifications on mobile
- Check bundle sizes after each optimization
- Get beta tester feedback on password strength UI

**Estimated total time: 17 hours (spread over 4 days)**
**Expected score improvement: 7.5 → 8.5 (+1.0 points)**
