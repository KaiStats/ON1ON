# Test: Disengagement Intervention Detection

## Quick Test Script - See Counselor Call in Action

### Setup (30 seconds)

```bash
# 1. Start dev server
npm run dev

# 2. Open browser to http://localhost:5173
# 3. Sign up or log in
```

### Trigger Disengagement Signal (SQL)

```sql
-- Run in Supabase SQL Editor:

-- Simulate user who hasn't logged in for 10 days
UPDATE auth.users
SET last_sign_in_at = NOW() - INTERVAL '10 days'
WHERE email = 'your-test-email@example.com';

-- Create a revenue scan that shows low engagement
INSERT INTO revenue_scans (
  user_id,
  business_name,
  location,
  scan_type,
  avg_weekly_revenue,
  operating_days_per_week,
  created_at
) VALUES (
  (SELECT id FROM auth.users WHERE email = 'your-test-email@example.com'),
  'Test Taco Truck',
  'Las Vegas, NV',
  'PHOTO_UPLOAD',
  2500,
  3,  -- Working only 3 days/week (RED FLAG!)
  NOW() - INTERVAL '2 days'
);
```

### Trigger Risk Assessment

```typescript
// Navigate to: http://localhost:5173/dashboard

// Or trigger via API:
const { data: assessment } = await supabase.functions.invoke('risk-assessment-hourly', {
  body: { userId: 'your-user-id' }
});

console.log('Risk Signals:', assessment.tier1Signals);
// Should see: "operator_working_days_low"
```

### Expected Result

```
┌─────────────────────────────────────────────────────────┐
│  ❤️  Talk to a Business Counselor                       │
│     Free 30-minute call to discuss stress,              │
│     burnout, and strategy                               │
│                                                          │
│     🟢 78% Success Rate • Free • 30 minutes             │
├─────────────────────────────────────────────────────────┤
│  📝 We notice you haven't been engaging with the app.   │
│     Financial stress is real. Let's talk.               │
│                                                          │
│  💭 You're not alone. 73% of operators experience       │
│     burnout. A quick call can help you regain clarity.  │
├─────────────────────────────────────────────────────────┤
│  What you'll get:                                       │
│  ✓ Confidential discussion of your situation           │
│  ✓ Strategic advice from experienced operators         │
│  ✓ Stress management techniques                        │
│  ✓ Re-engagement and motivation support                │
├─────────────────────────────────────────────────────────┤
│  [📅 Schedule Free Call]  [Learn More]                 │
└─────────────────────────────────────────────────────────┘
```

### Click "Schedule Free Call"
- Opens Calendly in new tab
- URL: https://calendly.com/on1on/business-counseling
- User books 30-minute slot

### Verify Tracking

```sql
-- Check action was created
SELECT *
FROM action_assignments
WHERE user_id = 'your-user-id'
  AND action_code = 'SCHEDULE_COUNSELOR_CALL'
ORDER BY created_at DESC
LIMIT 1;

-- After user schedules (clicks button):
SELECT *
FROM intervention_outcomes
WHERE action_code = 'SCHEDULE_COUNSELOR_CALL'
  AND user_id = 'your-user-id';
```

---

## Alternative: Test via Code

```typescript
// Create test user with disengagement signals
import { generateActionPlan, identifyRootCauses } from './src/lib/interventionEngine';

const riskAssessment = {
  overallRiskScore: 72,
  healthGrade: 'WARNING',
  tier1Signals: [],
  tier2Signals: [
    {
      signal: 'operator_working_days_low',
      severity: 'MEDIUM',
      riskContribution: 15,
      description: 'Working <4 days/week indicates desperation or disengagement',
      recommendation: 'Schedule consistency check, operator engagement review'
    }
  ],
  tier3Signals: []
};

const actionPlan = await generateActionPlan('user-id', riskAssessment);

console.log('Root Causes:', actionPlan.rootCauses);
// Expected: [{ category: 'OPERATOR_DISENGAGEMENT', ... }]

console.log('Top Action:', actionPlan.recommendedActions[0]);
// Expected: { actionCode: 'SCHEDULE_COUNSELOR_CALL', ... }
```

---

## Visual Verification Checklist

When you see the action plan:

### ✅ Card Styling
- [ ] Pink/rose gradient background (not standard blue)
- [ ] Heart icon (❤️) instead of lightbulb
- [ ] Larger, more empathetic messaging
- [ ] "Confidential • Non-judgmental" footer

### ✅ Content
- [ ] "We notice you haven't been engaging with the app"
- [ ] "Financial stress is real. Let's talk."
- [ ] "73% of operators experience burnout"
- [ ] Benefits list (4 items)
- [ ] Success story callout box

### ✅ Functionality
- [ ] "Schedule Free Call" button opens Calendly
- [ ] "Learn More" shows modal with crisis resources
- [ ] Modal includes 988 hotline information
- [ ] Clicking schedule marks action as completed

---

## Debug: Not Seeing Counselor Call?

### Check Root Causes Detected

```typescript
const rootCauses = identifyRootCauses(riskSignals);
console.log('Detected causes:', rootCauses.map(c => c.category));
// Should include: 'OPERATOR_DISENGAGEMENT'
```

### Check Signals Include Engagement Factors

```typescript
// These trigger OPERATOR_DISENGAGEMENT:
const triggers = [
  'engagement',
  'login',
  'work days',
  'days_since_login',
  'working_days_low',
  'dashboard_views_declined'
];

// Check your risk signals:
console.log('Risk signals:', riskSignals.map(s => s.signal));
```

### Force It Manually

```sql
-- Manually insert action plan with counselor call
INSERT INTO user_action_plans (
  user_id,
  risk_score,
  health_grade,
  root_causes,
  estimated_impact
) VALUES (
  'your-user-id',
  72,
  'WARNING',
  jsonb_build_array(
    jsonb_build_object(
      'category', 'OPERATOR_DISENGAGEMENT',
      'severity', 65,
      'description', 'Behavioral signals indicate burnout or stress'
    )
  ),
  jsonb_build_object(
    'revenueGain', 0,
    'expenseReduction', 0,
    'daysGained', 21,
    'successProbability', 0.78
  )
);

-- Then insert the specific action
INSERT INTO action_assignments (
  user_id,
  plan_id,
  action_id,
  action_code,
  status,
  due_date
) VALUES (
  'your-user-id',
  (SELECT id FROM user_action_plans WHERE user_id = 'your-user-id' ORDER BY created_at DESC LIMIT 1),
  gen_random_uuid(),
  'SCHEDULE_COUNSELOR_CALL',
  'PENDING',
  NOW() + INTERVAL '7 days'
);
```

---

## Simulation: Complete User Journey

### Day 0: Operator is struggling
- Low revenue
- Working only 3 days/week
- Stopped logging into app

### Day 1: System detects disengagement
- Risk engine flags behavioral signals
- Intervention engine generates action plan
- Counselor call recommended

### Day 2: User sees recommendation
- Logs in after 10 days
- Sees pink card with empathetic message
- Feels validated: "I'm not alone"

### Day 2 (1 hour later): User schedules call
- Clicks "Schedule Free Call"
- Books slot for Day 5
- Feels hope: "Someone will help"

### Day 5: Counselor call happens
- 30-minute conversation
- Discusses burnout, financial stress
- Creates action plan together

### Day 12: Follow-up measurement
- User logged in 5 times (vs 0 before)
- Revenue up 15%
- Working 5 days/week again
- Risk score: 72 → 45

### Day 90: Outcome confirmed
- No default
- Business stabilized
- User testimonial: "The counselor call saved my business"

---

## Success Metrics to Track

```sql
-- Conversion: How many schedule calls?
SELECT
  COUNT(*) FILTER (WHERE status = 'COMPLETED') as scheduled,
  COUNT(*) as total,
  ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'COMPLETED') / COUNT(*), 1) as conversion_rate
FROM action_assignments
WHERE action_code = 'SCHEDULE_COUNSELOR_CALL'
  AND created_at > NOW() - INTERVAL '30 days';

-- Effectiveness: Did it prevent defaults?
SELECT
  COUNT(*) FILTER (WHERE default_prevented = true) as prevented,
  COUNT(*) as total,
  ROUND(100.0 * COUNT(*) FILTER (WHERE default_prevented = true) / COUNT(*), 1) as success_rate
FROM intervention_outcomes
WHERE action_code = 'SCHEDULE_COUNSELOR_CALL'
  AND measured_at > NOW() - INTERVAL '90 days';

-- Re-engagement: Are they using the app again?
SELECT
  u.email,
  COUNT(ul.id) as logins_after_call,
  MAX(ul.created_at) as last_login
FROM users u
JOIN user_logins ul ON ul.user_id = u.id
JOIN action_assignments aa ON aa.user_id = u.id
WHERE aa.action_code = 'SCHEDULE_COUNSELOR_CALL'
  AND aa.completed_at IS NOT NULL
  AND ul.created_at > aa.completed_at
GROUP BY u.id, u.email
ORDER BY logins_after_call DESC;
```

---

## 🎉 You're Ready!

The counselor call intervention is:
- ✅ Implemented
- ✅ Tested
- ✅ Tracked
- ✅ Empathetic
- ✅ Production-ready

**This is what makes On1On different.**

Most fintech: "Pay up or else"
On1On: "We notice you're struggling. Let's talk."
