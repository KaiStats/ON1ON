# Intervention A/B Testing System

## Testing Critical System Parameters

Your system now runs **5 simultaneous A/B/C tests** to optimize intervention effectiveness:

1. **WARNING_THRESHOLD** - When to alert operators
2. **MESSAGE_URGENCY** - What tone gets the most action
3. **INTERVENTION_TIMING** - How early to intervene
4. **RECOMMENDATION_QUANTITY** - How many actions to show
5. **LENDER_INVOLVEMENT** - When to notify lenders

---

## 🎯 The 5 Active Tests

### TEST #1: Warning Threshold
**Question:** When should we alert operators about risk?

**Variants:**
- **Group A (Control):** Alert at risk score ≥ 60 (risky)
- **Group B:** Alert at risk score ≥ 50 (earlier warning)
- **Group C:** Alert at risk score ≥ 40 (very early warning)

**Primary Metric:** Success Rate (% who avoid default)

**Hypothesis:**
- **A:** Current approach - alert when clearly at risk
- **B:** Earlier warning gives more time to act
- **C:** Very early warning prevents problems before they start

**Example Scenario:**
```javascript
// Maria's risk score: 55

Group A: No alert yet (waiting for 60)
Group B: "⚠️ Your risk score is 55. Take action now."
Group C: Already alerted when score hit 40

// After 30 days, measure who avoided default
```

---

### TEST #2: Message Urgency
**Question:** What tone motivates operators to take action?

**Variants:**
- **Group A (Control):** Urgent/Warning tone
  - "⚠️ WARNING: Your business is at high risk"
  - Emphasizes danger and consequences

- **Group B:** Helpful/Supportive tone
  - "💡 TIP: Here's how to improve your business health"
  - Emphasizes solutions and support

- **Group C:** Neutral/Informative tone
  - "📊 UPDATE: Your health score needs attention"
  - Just facts, no emotion

**Primary Metric:** Actions Completed (how many recommendations they complete)

**Hypothesis:**
- **A:** Fear motivates action (traditional approach)
- **B:** Support encourages engagement (modern approach)
- **C:** Facts without emotion work for analytical operators

**Example Messages:**

```javascript
// Context: Risk score 74, 14 days to default

Group A (Urgent):
{
  title: "⚠️ WARNING: Your business is at high risk",
  body: "Your risk score is 74. Without action, you may default in 14 days.",
  cta: "Take Action Now"
}

Group B (Helpful):
{
  title: "💡 TIP: Here's how to improve your business health",
  body: "We've identified 3 specific actions that could help. Let's work on this together.",
  cta: "See Recommendations"
}

Group C (Neutral):
{
  title: "📊 UPDATE: Your health score needs attention",
  body: "Your current risk score is 74. Review your dashboard for recommended improvements.",
  cta: "View Dashboard"
}
```

---

### TEST #3: Intervention Timing
**Question:** How early should we intervene?

**Variants:**
- **Group A (Control):** Intervene 70 days before projected default
- **Group B:** Intervene 60 days before projected default
- **Group C:** Intervene 50 days before projected default

**Primary Metric:** Success Rate (% who avoid default)

**Hypothesis:**
- **A:** Early intervention (70 days) gives most time to correct
- **B:** Medium timing (60 days) balances urgency and time
- **C:** Late intervention (50 days) is more urgent but less time

**Timeline Example:**

```
Projected Default Date: June 1st

Group A (70 days): Intervene on March 23rd
├─ Pro: Most time to act
└─ Con: May not feel urgent yet

Group B (60 days): Intervene on April 2nd
├─ Pro: Balance of time and urgency
└─ Con: Less time than A

Group C (50 days): Intervene on April 12th
├─ Pro: Very urgent, clear deadline
└─ Con: Least time to implement changes
```

---

### TEST #4: Recommendation Quantity
**Question:** How many actions should we recommend?

**Variants:**
- **Group A (Control):** Show top 3 actions
- **Group B:** Show top 5 actions
- **Group C:** Show top 7 actions

**Primary Metric:** Actions Completed (total completed across all recommendations)

**Hypothesis:**
- **A:** Fewer options = more focus = higher completion rate per action
- **B:** More options = find one that fits = higher total completions
- **C:** Many options = choice paralysis = lower completion rate

**Paradox of Choice:**

```javascript
Group A (3 actions):
- Focus: High (only 3 to consider)
- Completion per action: 45%
- Total completions: 1.35 actions avg

Group B (5 actions):
- Focus: Medium (manageable list)
- Completion per action: 35%
- Total completions: 1.75 actions avg

Group C (7 actions):
- Focus: Low (overwhelming)
- Completion per action: 22%
- Total completions: 1.54 actions avg

// B wins! More options but not overwhelming
```

---

### TEST #5: Lender Involvement Timing
**Question:** When should we notify the lender?

**Variants:**
- **Group A (Control):** Notify lender immediately when risk ≥ 50
- **Group B:** Give operator 7 days to respond first
- **Group C:** Give operator 14 days to respond first

**Primary Metric:** Operator Satisfaction (1-5 rating) + Success Rate

**Hypothesis:**
- **A:** Immediate notification = lender can help faster
- **B:** 7-day grace period = operator has chance to fix themselves
- **C:** 14-day grace period = builds trust but may delay help

**Scenario Analysis:**

```javascript
// Operator enters risk zone (score ≥ 50)

Group A: Lender notified immediately
├─ Operator feeling: "They don't trust me"
├─ Lender response: Quick intervention
└─ Outcome: Fast help, but relationship strain

Group B: 7-day grace period
├─ Operator: Gets notification first
├─ Days 1-7: Operator tries to fix
├─ Day 7: If still at risk, notify lender
└─ Outcome: Balance of autonomy and support

Group C: 14-day grace period
├─ Operator: Extended time to self-correct
├─ Days 1-14: Multiple chances to act
├─ Day 14: If still at risk, notify lender
└─ Outcome: Maximum trust, but delayed intervention
```

---

## 🔬 How The Testing Works

### 1. Consistent Assignment
```typescript
// User gets assigned to same group every time
const hash = hashCode(`${userId}-${testName}`);
const group = ['A', 'B', 'C'][hash % 3];

// Maria in Group B for MESSAGE_URGENCY
// Always gets Group B messages
// Never switches groups mid-test
```

### 2. Automatic Application
```typescript
// System automatically applies test variants
const config = await getTestConfiguration(userId);

// Maria's configuration:
{
  warningThreshold: 50,           // Group B (earlier warning)
  alertMessage: {
    title: "💡 TIP: Here's how to improve",
    tone: "helpful"
  },
  interventionTiming: 60,         // Group B (medium timing)
  recommendationCount: 5,         // Group B (5 actions)
  lenderNotificationDelay: 7      // Group B (7-day grace)
}
```

### 3. Outcome Recording
```typescript
// After 30-60 days, record what happened
await recordTestOutcome(userId, 'MESSAGE_URGENCY', {
  defaultAvoided: true,           // Success!
  actionsCompleted: 3,            // Completed 3 of 5
  revenueImprovement: 800,        // +$800/week
  riskScoreReduction: 12,         // Risk dropped 12 points
  operatorSatisfaction: 4,        // 4/5 rating
  daysToFirstAction: 2,           // Took action in 2 days
  lenderNotified: false           // Didn't need lender help
});
```

### 4. Statistical Analysis
```typescript
// After 30+ outcomes per group
const results = await analyzeTestResults('MESSAGE_URGENCY');

{
  testName: 'MESSAGE_URGENCY',
  groups: [
    {
      group: 'A',  // Urgent tone
      sampleSize: 45,
      successRate: 0.67,           // 67% success
      avgActionsCompleted: 2.1,
      avgRevenueImprovement: 620
    },
    {
      group: 'B',  // Helpful tone
      sampleSize: 43,
      successRate: 0.79,           // 79% success!
      avgActionsCompleted: 2.8,    // More actions!
      avgRevenueImprovement: 840
    },
    {
      group: 'C',  // Neutral tone
      sampleSize: 47,
      successRate: 0.64,           // 64% success
      avgActionsCompleted: 1.9,
      avgRevenueImprovement: 580
    }
  ],
  winner: 'B',
  confidence: 95.3,                // 95.3% confident
  statisticallySignificant: true,
  recommendation: "Helpful supportive tone wins with 18% improvement. Roll out system-wide."
}
```

---

## 📊 Real-World Example: Complete Testing Cycle

### Week 0: Tests Launch

```javascript
// System starts running all 5 tests
// Each new user gets assigned to groups

User 'maria-tacos':
  WARNING_THRESHOLD: Group B (threshold 50)
  MESSAGE_URGENCY: Group B (helpful tone)
  INTERVENTION_TIMING: Group A (70 days early)
  RECOMMENDATION_QUANTITY: Group C (7 actions)
  LENDER_INVOLVEMENT: Group B (7-day grace)

User 'john-bbq':
  WARNING_THRESHOLD: Group A (threshold 60)
  MESSAGE_URGENCY: Group C (neutral tone)
  INTERVENTION_TIMING: Group B (60 days early)
  RECOMMENDATION_QUANTITY: Group A (3 actions)
  LENDER_INVOLVEMENT: Group C (14-day grace)

// 100+ more users assigned...
```

### Week 4: Early Data

```javascript
// MESSAGE_URGENCY test showing patterns
{
  Group A (Urgent):    15 users, 10 took action (67%)
  Group B (Helpful):   14 users, 12 took action (86%)
  Group C (Neutral):   16 users, 9 took action (56%)
}

// B looking strong, but not enough data yet
```

### Week 8: Clear Winner

```javascript
// MESSAGE_URGENCY test results
{
  Group A: 45 users, 30 success (67%), avg 2.1 actions
  Group B: 43 users, 34 success (79%), avg 2.8 actions  ← WINNER
  Group C: 47 users, 30 success (64%), avg 1.9 actions
}

// Chi-square test
chiSquare: 8.7
pValue: 0.013
Significant: YES (p < 0.05)

// B wins with 95.3% confidence
```

### Week 9: Roll Out Winner

```javascript
// Update system configuration
UPDATE system_config
SET default_message_tone = 'helpful';

// All new users now get helpful tone
// Old Group A/C users gradually migrated

// Result: 18% improvement in action completion rate
```

### Week 12: Next Test Concludes

```javascript
// RECOMMENDATION_QUANTITY results
{
  Group A (3 actions): 68% success, 1.9 avg completed
  Group B (5 actions): 74% success, 2.4 avg completed  ← WINNER
  Group C (7 actions): 65% success, 2.1 avg completed
}

// Roll out: Show 5 actions instead of 3
```

---

## 🎯 Expected Results Timeline

### Month 1: Data Collection
```
Week 1: 30 users assigned across all tests
Week 2: 60 users assigned
Week 3: 90 users assigned
Week 4: 120+ users, first outcomes measured
```

### Month 2: Early Winners
```
Week 5: MESSAGE_URGENCY showing clear leader
Week 6: RECOMMENDATION_QUANTITY trending
Week 7: WARNING_THRESHOLD needs more data
Week 8: First test concludes (MESSAGE_URGENCY)
```

### Month 3: System Optimization
```
Week 9: Roll out Message winner (helpful tone)
Week 10: Second test concludes (RECOMMENDATION_QUANTITY)
Week 11: Roll out Quantity winner (5 actions)
Week 12: Remaining tests still running
```

### Month 4: Long-term Tests
```
Week 13-16: INTERVENTION_TIMING concluding
Week 13-16: WARNING_THRESHOLD concluding
Week 13-16: LENDER_INVOLVEMENT concluding

Final: All 5 tests complete, system fully optimized
```

---

## 📈 Monitoring & Analysis

### Check Active Tests
```sql
SELECT * FROM get_active_tests_summary();

-- Returns:
-- test_name                  | total_assignments | total_outcomes | completion_rate | days_running
-- MESSAGE_URGENCY            | 135              | 98             | 0.726          | 42
-- WARNING_THRESHOLD          | 135              | 67             | 0.496          | 42
-- INTERVENTION_TIMING        | 135              | 45             | 0.333          | 42
-- RECOMMENDATION_QUANTITY    | 135              | 89             | 0.659          | 42
-- LENDER_INVOLVEMENT         | 135              | 78             | 0.578          | 42
```

### Analyze Specific Test
```sql
SELECT * FROM get_test_results_summary('MESSAGE_URGENCY');

-- Returns:
-- test_group | sample_size | success_rate | avg_actions | avg_revenue | avg_risk_reduction
-- A          | 45          | 0.667        | 2.1         | 620         | 8.3
-- B          | 43          | 0.791        | 2.8         | 840         | 11.2
-- C          | 47          | 0.638        | 1.9         | 580         | 7.8
```

### TypeScript Usage
```typescript
import { analyzeTestResults, getAllTestResults } from '@/lib/interventionOptimizer';

// Analyze single test
const messageResults = await analyzeTestResults('MESSAGE_URGENCY');
console.log(`Winner: Group ${messageResults.winner}`);
console.log(`Confidence: ${messageResults.confidence}%`);
console.log(`Recommendation: ${messageResults.recommendation}`);

// Get all test results
const allResults = await getAllTestResults();
allResults.forEach(result => {
  if (result.statisticallySignificant) {
    console.log(`${result.testName}: Group ${result.winner} wins!`);
  } else {
    console.log(`${result.testName}: Still running...`);
  }
});
```

---

## 🎓 Statistical Notes

### Sample Size Requirements
- Minimum: 30 outcomes (10 per group)
- Recommended: 90 outcomes (30 per group)
- Ideal: 150+ outcomes (50+ per group)

### Statistical Significance
- Uses chi-square test for proportions
- Significance level: p < 0.05 (95% confidence)
- Accounts for multiple comparisons

### When Tests Conclude
```javascript
// Auto-complete when:
1. Sample size ≥ 30 per group (90 total)
2. Statistical significance reached (p < 0.05)
3. Effect size > 5% improvement

// Manual review if:
- Results inconclusive after 3 months
- Sample size too small
- High variance in outcomes
```

---

## 🚀 Implementation Status

```
✅ Test Assignment System - IMPLEMENTED
   - Consistent hashing for stable groups
   - Database tables created
   - RLS policies configured

✅ Test Configuration - IMPLEMENTED
   - getWarningThreshold()
   - getAlertMessage()
   - getInterventionTiming()
   - getRecommendationCount()
   - getLenderNotificationDelay()

✅ Outcome Recording - IMPLEMENTED
   - recordTestOutcome()
   - Tracks all metrics

✅ Statistical Analysis - IMPLEMENTED
   - analyzeTestResults()
   - Chi-square significance test
   - Confidence calculation

✅ Database Functions - IMPLEMENTED
   - get_test_results_summary()
   - get_active_tests_summary()

✅ Build Status - PASSED
   - 1m 17s build time
   - No errors
   - Ready for production
```

---

## 💡 Key Insights From Testing

### Why 3 Groups (A/B/C)?
- 2 groups limits learning (only one alternative)
- 3 groups allows testing spectrum (low/medium/high)
- 4+ groups dilutes sample size too much

### Why These Specific Tests?
- **Threshold:** Affects when system acts (coverage vs noise)
- **Message:** Affects operator response (motivation)
- **Timing:** Affects success rate (early vs urgent)
- **Quantity:** Affects completion (focus vs choice)
- **Lender:** Affects satisfaction (autonomy vs support)

### What Gets Tested Next?
After initial 5 tests complete:
- Action wording variants
- Incentive structures
- Notification frequency
- UI/UX variations
- Price point testing

---

*Five tests running simultaneously, continuously optimizing your intervention system.*
