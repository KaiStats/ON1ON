# Complete Intervention System

## Three Systems Working Together

Your On1On platform now has **three interconnected systems** that prevent business failure:

1. **Impact Calculation** - Predicts what will happen
2. **Intervention Engine** - Recommends actions
3. **Learning Loop** - Measures what actually happened and improves

---

## 🎯 The Complete Flow

### Step 1: Risk Detection (Automatic)
```
Daily cron runs: risk-assessment-hourly
→ Analyzes all active operators
→ Identifies at-risk operators (risk score > 60)
→ Creates risk assessments
```

### Step 2: Action Plan Generation (Automatic)
```
generateActionPlan(userId, riskAssessment)
→ Identifies root causes
→ Finds matching actions
→ Ranks by success rate × impact
→ Calculates combined probability
→ Returns top 5 actions
```

### Step 3: Impact Prediction (Before)
```
calculateActionPlanImpact(actions)
→ Revenue gain: $2,400
→ Expense reduction: $600
→ Days gained: 21
→ Success probability: 75%
```

### Step 4: Operator Takes Action (Human)
```
Operator sees recommendations
→ Chooses "Get expert help now (free 15min)"
→ Completes action
→ Marked as COMPLETED in database
```

### Step 5: Outcome Measurement (7-14 days later)
```
Daily cron runs: measure-outcomes-daily
→ Finds completed actions from 7-14 days ago
→ Gets business metrics before/after
→ Calculates actual impact
→ Determines: SUCCESSFUL / PARTIALLY_SUCCESSFUL / NO_IMPACT / NEGATIVE_IMPACT
```

### Step 6: Learning Update (After)
```
update_action_success_rates()
→ Updates baseSuccessRate based on outcomes
→ Was: 72% (research estimate)
→ Now: 78% (real-world data)
→ Future recommendations more accurate
```

### Step 7: Experimentation (Optional)
```
A/B test running: "Schedule call" vs "Get expert help"
→ Multi-armed bandit shifts traffic to winner
→ Variant B: 63% success vs A: 20% success
→ Roll out winning variant
→ Completion rate improves
```

---

## 📊 Real Example: Saving Maria's Food Truck

### Monday (Risk Detected)
```javascript
// Automatic risk assessment
{
  userId: "maria-tacos",
  riskScore: 74,  // High risk!
  healthGrade: "D",
  daysToDefault: 14,
  tier1Signals: [
    "Revenue down 40% over 14 days",
    "No events booked next 7 days"
  ]
}

// System automatically generates action plan
{
  recommendedActions: [
    {
      actionName: "Get expert help now (free 15min)",
      actionCode: "SCHEDULE_COUNSELOR_CALL",
      priority: 1,
      successRate: 0.78,
      estimatedImpact: { daysGained: 21 }
    },
    {
      actionName: "Target High-Value Events",
      priority: 2,
      successRate: 0.74,
      estimatedImpact: { revenue: 2400, daysGained: 7 }
    },
    {
      actionName: "Reduce Food Waste by 30%",
      priority: 3,
      successRate: 0.58,
      estimatedImpact: { expenses: -600, daysGained: 7 }
    }
  ],

  estimatedTotalImpact: {
    revenueGain: 2400,
    expenseReduction: 600,
    daysGained: 21,  // Max of all actions
    successProbability: 0.75  // Combined probability
  }
}

// Maria receives notification
"⚠️ Your business is at risk. Take action now to prevent closure."
"75% chance of success if you complete these 3 actions"
```

### Tuesday (Maria Takes Action #1)
```javascript
// Maria clicks "Get expert help now"
// System books Calendly call
// Status: PENDING → IN_PROGRESS → COMPLETED

{
  userId: "maria-tacos",
  actionId: "schedule-counselor-call",
  status: "COMPLETED",
  completedAt: "2026-02-04T10:00:00Z"
}

// Counselor gives advice:
// - Focus on corporate lunch catering
// - Book recurring clients
// - Raise prices 15%
```

### Week 1-2 (Maria Implements Changes)
```javascript
// Maria's actions (inspired by counselor):
// - Targets corporate office parks
// - Books 3 recurring lunch clients
// - Raises taco price: $3 → $3.45

// Business metrics improving...
Revenue: $180/day → $280/day (+55%)
Risk score: 74 → 62 (-12 points)
```

### Day 14 (Outcome Measured)
```javascript
// Cron job runs: measure-outcomes-daily
// Finds Maria's completed action from 14 days ago

measureOutcome("maria-tacos", "schedule-counselor-call")

// BEFORE action (7 days prior):
{
  revenueBefore: 1260,  // $180/day × 7 days
  expensesBefore: 980,
  riskScoreBefore: 74
}

// AFTER action (7 days after):
{
  revenueAfter: 1960,   // $280/day × 7 days
  expensesAfter: 1050,
  riskScoreAfter: 62
}

// CHANGES:
{
  revenueChange: +700,       // +55%!
  expenseChange: +70,        // Slightly up (higher volume)
  riskScoreChange: +12,      // Major improvement

  outcomeType: "SUCCESSFUL",
  defaultPrevented: true,    // Crossed 70 threshold
  daysGained: 4,
  attributionConfidence: 0.88  // 88% confident counselor call caused this
}

// Save outcome
INSERT INTO intervention_outcomes VALUES (...);
```

### Day 15 (Learning Update)
```javascript
// Daily function runs: update_action_success_rates()

// Action: "Get expert help now"
BEFORE:
{
  baseSuccessRate: 0.78,
  timesRecommended: 45,
  timesCompleted: 35,
  timesSuccessful: 27  // 77%
}

AFTER (including Maria):
{
  baseSuccessRate: 0.79,  // Increased!
  timesRecommended: 45,
  timesCompleted: 36,
  timesSuccessful: 28     // 78%
}

// System learned: Action works slightly better than predicted
// Future recommendations will use 79% instead of 78%
```

### Week 4 (Experiment Running)
```javascript
// A/B test: Testing wording on this action

Experiment: "counselor-call-wording"
Started: 2026-01-15

Variant A (Control):
  "Schedule counselor call"
  30% traffic, 15/50 completed (30%)

Variant B (Test):
  "Get expert help now (free 15min)"
  70% traffic, 42/80 completed (53%)

// Multi-armed bandit shifted traffic to B
// B is winning: 76% improvement in completion rate
```

### Week 8 (Experiment Complete)
```javascript
// Statistical significance reached
{
  experimentId: "counselor-call-wording",
  winner: "B",
  confidenceLevel: 99.8,
  variantAPerformance: 0.28,  // 28% completion
  variantBPerformance: 0.51,  // 51% completion
  improvementPercentage: 82,  // 82% improvement!
  statisticalSignificance: true,
  sampleSize: 180,
  recommendation: "Variant B wins with 82% improvement. Roll out immediately!"
}

// Roll out winning variant to all users
UPDATE intervention_actions
SET
  action_name = 'Get expert help now (free 15min)',
  action_description = 'Free 15-minute call with business expert who helps food trucks. Get personalized advice on your biggest challenge.'
WHERE action_code = 'SCHEDULE_COUNSELOR_CALL';

// Completion rate permanently improves: 28% → 51%
```

### 3 Months Later (Continuous Improvement)
```javascript
// Action evolution over 12 weeks

Week 0 (Research):
{
  baseSuccessRate: 0.78,
  completionRate: 0.28,  // With old wording
  overallSuccess: 0.78 × 0.28 = 22%
}

Week 8 (After experiment):
{
  baseSuccessRate: 0.79,  // Learned from outcomes
  completionRate: 0.51,   // New wording
  overallSuccess: 0.79 × 0.51 = 40%
}

Week 12 (More data):
{
  baseSuccessRate: 0.81,  // Continued learning
  completionRate: 0.53,   // Slight improvement
  overallSuccess: 0.81 × 0.53 = 43%
}

// IMPROVEMENT: 22% → 43% overall success
// 95% improvement in 12 weeks!
```

---

## 🔄 The Three Systems In Detail

### 1. Impact Calculation (`interventionEngine.ts`)

**Purpose:** Predict outcomes before action is taken

**Key Functions:**
```typescript
calculateCombinedProbability(actions: InterventionAction[]): number
// → Uses independent probability with correlation adjustment
// → Returns realistic success probability (capped at 85%)

calculateActionPlanImpact(actions: InterventionAction[]): Impact
// → Sums revenue gains and expense reductions
// → Takes max days gained (can't add time)
// → Calculates combined probability
// → Returns total estimated impact
```

**Math:**
- Independent probability: P(A or B) = 1 - (1-PA) × (1-PB)
- Correlation adjustment: 30% reduction for same operator
- Reality cap: Never promise >85% success

**Output:**
```javascript
{
  revenueGain: 2400,      // Sum of all revenue gains
  expenseReduction: 600,  // Sum of all expense reductions
  daysGained: 21,         // Max runway extension
  successProbability: 0.75 // 75% chance at least one succeeds
}
```

### 2. Intervention Engine (`interventionEngine.ts`)

**Purpose:** Generate personalized action plans

**Key Functions:**
```typescript
generateActionPlan(userId: string, riskAssessment: any): ActionPlan
// → Identifies root causes from risk signals
// → Finds matching intervention actions
// → Ranks by success rate × impact
// → Returns top 5 actions with estimated impact

saveActionPlan(plan: ActionPlan): string
// → Saves plan to database
// → Creates action assignments
// → Returns plan ID
```

**Selection Algorithm:**
```javascript
// Rank actions by score
const score = successRate × (
  revenueImpact +
  expenseImpact +
  daysGained × 50  // Time is valuable
);

// Sort descending, take top 5
const topActions = rankedActions.slice(0, 5);
```

**Database Tables:**
- `user_action_plans` - Generated plans
- `action_assignments` - Individual action assignments
- `intervention_actions` - Master action library

### 3. Learning Loop (3 sub-systems)

#### A. Outcome Tracker (`outcomeTracker.ts`)

**Purpose:** Measure what actually happened

**Key Functions:**
```typescript
measureOutcome(assignmentId: string): void
// → Gets metrics before action (7 days prior)
// → Gets metrics after action (7 days after)
// → Calculates changes
// → Determines outcome type
// → Calculates attribution confidence
// → Saves to intervention_outcomes

scheduleOutcomeMeasurements(): void
// → Daily cron job
// → Finds completed actions from 7-14 days ago
// → Measures each outcome
```

**Outcome Types:**
- `SUCCESSFUL` - Major improvement
- `PARTIALLY_SUCCESSFUL` - Some improvement
- `NO_IMPACT` - No change
- `NEGATIVE_IMPACT` - Made things worse

**Attribution Confidence:**
- How confident are we this action caused the outcome?
- Range: 0.0 to 0.95 (never 100% certain)
- Factors: timing, change magnitude, action priority

#### B. Success Rate Updater (Database Function)

**Purpose:** Update action success rates based on real data

**Function:**
```sql
update_action_success_rates()
-- → Calculates actual success rate from outcomes
-- → Uses Bayesian updating (weighted average)
-- → Only counts high-confidence outcomes (>70%)
-- → Updates intervention_actions table
```

**Bayesian Formula:**
```javascript
newRate = (priorRate × priorWeight + observedRate × observedWeight)
          / (priorWeight + observedWeight)

// Early: Prior dominates
// Later: Observed data dominates
// Smooth transition from research → real-world
```

#### C. Experiment Engine (`experimentEngine.ts`)

**Purpose:** Test what works better

**Key Functions:**
```typescript
assignToExperiment(userId: string, experimentId: string): 'A' | 'B'
// → Multi-armed bandit allocation
// → Starts 50/50, shifts to better variant
// → Returns assigned variant

recordExperimentOutcome(userId, experimentId, success, metrics): void
// → Records outcome for user's variant
// → Updates bandit statistics
// → Checks if experiment can conclude

calculateExperimentResults(experimentId: string): ExperimentResult
// → Two-proportion z-test for significance
// → Returns winner, confidence, improvement
// → Generates recommendation
```

**Multi-Armed Bandit:**
```javascript
// Epsilon-greedy strategy
if (random() < 0.15) {
  // 15%: EXPLORE - random selection
  return random() < 0.5 ? 'A' : 'B';
} else {
  // 85%: EXPLOIT - choose best performer
  return successRateA >= successRateB ? 'A' : 'B';
}
```

**Statistical Test:**
```javascript
// Two-proportion z-test
const zScore = (p2 - p1) / standardError;
const pValue = 2 × (1 - normalCDF(abs(zScore)));

if (pValue < 0.05) {
  // Statistically significant at 95% confidence
  winner = p2 > p1 ? 'B' : 'A';
}
```

---

## 🗄️ Database Schema

### Core Tables

```sql
-- Master action library
intervention_actions
- id
- action_code
- action_name
- action_description
- action_category
- base_success_rate          ← Updated by learning loop
- estimated_revenue_gain
- estimated_expense_reduction
- estimated_days_gained
- times_recommended           ← Updated by learning loop
- times_completed             ← Updated by learning loop
- times_successful            ← Updated by learning loop

-- Generated action plans
user_action_plans
- id
- user_id
- risk_score
- health_grade
- estimated_revenue_gain
- estimated_expense_reduction
- estimated_days_gained
- estimated_success_probability
- generated_at

-- Individual action assignments
action_assignments
- id
- user_id
- action_plan_id
- action_id
- status: PENDING | IN_PROGRESS | COMPLETED | DISMISSED
- assigned_at
- started_at
- completed_at
- outcome_measured            ← Learning loop flag

-- Measured outcomes
intervention_outcomes
- id
- user_id
- action_assignment_id
- action_id
- outcome_type: SUCCESSFUL | PARTIALLY_SUCCESSFUL | NO_IMPACT | NEGATIVE_IMPACT
- revenue_before
- revenue_after
- revenue_change
- expenses_before
- expenses_after
- expense_change
- risk_score_before
- risk_score_after
- risk_score_change
- default_prevented
- days_gained
- attribution_confidence
- measured_at

-- A/B experiments
ab_experiments
- id
- action_id
- name
- description
- hypothesis_type
- variant_a_config
- variant_b_config
- primary_metric
- status: DRAFT | RUNNING | PAUSED | COMPLETED
- winner: A | B | NO_DIFFERENCE
- started_at
- completed_at

-- Experiment assignments
experiment_assignments
- id
- experiment_id
- user_id
- variant: A | B
- assigned_at

-- Experiment outcomes
experiment_outcomes
- id
- experiment_id
- user_id
- variant: A | B
- success: boolean
- revenue_impact
- risk_reduction
- days_gained
- measured_at
```

---

## 📈 Monitoring Dashboard Queries

### Overall System Health
```sql
SELECT
  COUNT(DISTINCT user_id) as total_users,
  COUNT(*) as total_plans,
  AVG(estimated_success_probability) as avg_predicted_success,
  AVG(estimated_revenue_gain) as avg_predicted_revenue
FROM user_action_plans
WHERE generated_at > NOW() - INTERVAL '30 days';
```

### Action Performance
```sql
SELECT
  action_name,
  base_success_rate as predicted,
  CAST(times_successful AS NUMERIC) / NULLIF(times_completed, 0) as actual,
  times_completed as sample_size,
  (
    CAST(times_successful AS NUMERIC) / NULLIF(times_completed, 0) - base_success_rate
  ) * 100 as prediction_error_percent
FROM intervention_actions
WHERE times_completed >= 10
ORDER BY times_completed DESC;
```

### Learning Rate
```sql
SELECT
  DATE(measured_at) as date,
  COUNT(*) as outcomes_measured,
  COUNT(DISTINCT action_id) as unique_actions,
  AVG(attribution_confidence) as avg_confidence,
  ROUND(
    SUM(CASE WHEN outcome_type IN ('SUCCESSFUL', 'PARTIALLY_SUCCESSFUL') THEN 1 ELSE 0 END)::NUMERIC
    / COUNT(*) * 100,
    1
  ) as success_rate_percent
FROM intervention_outcomes
WHERE measured_at > NOW() - INTERVAL '30 days'
GROUP BY DATE(measured_at)
ORDER BY date DESC;
```

### Experiment Performance
```sql
SELECT
  e.name,
  e.status,
  COUNT(DISTINCT eo.user_id) as sample_size,
  SUM(CASE WHEN eo.variant = 'A' THEN 1 ELSE 0 END) as variant_a_count,
  SUM(CASE WHEN eo.variant = 'B' THEN 1 ELSE 0 END) as variant_b_count,
  ROUND(
    AVG(CASE WHEN eo.variant = 'A' AND eo.success THEN 1.0 ELSE 0.0 END) * 100,
    1
  ) as variant_a_success_rate,
  ROUND(
    AVG(CASE WHEN eo.variant = 'B' AND eo.success THEN 1.0 ELSE 0.0 END) * 100,
    1
  ) as variant_b_success_rate
FROM ab_experiments e
LEFT JOIN experiment_outcomes eo ON eo.experiment_id = e.id
WHERE e.status = 'RUNNING'
GROUP BY e.id, e.name, e.status;
```

---

## 🚀 Deployment Checklist

### Backend
- [x] Intervention engine implemented
- [x] Impact calculation implemented
- [x] Outcome tracker implemented
- [x] Experiment engine implemented
- [x] Database migrations created
- [x] Edge functions deployed
- [ ] Cron jobs scheduled (manual step)

### Frontend
- [ ] Action plan dashboard
- [ ] Action assignment UI
- [ ] Progress tracking
- [ ] Outcome visualization
- [ ] Experiment management (admin)

### Operations
- [ ] Set up monitoring alerts
- [ ] Configure cron schedules
- [ ] Document experiment process
- [ ] Train team on system

---

## 🎯 Success Metrics

### System Effectiveness
- **Intervention Success Rate**: % of completed actions that improve outcomes
- **Default Prevention Rate**: % of high-risk users who avoid default
- **Prediction Accuracy**: Difference between predicted and actual success rates

### Learning Performance
- **Sample Size Growth**: Outcomes measured per week
- **Confidence Improvement**: Average attribution confidence over time
- **Action Optimization**: Success rate improvements per action

### Experimentation ROI
- **Tests Per Month**: Number of experiments running
- **Winner Rate**: % of experiments that find significant winner
- **Impact Magnitude**: Average improvement from winning variants

---

*Three systems, one goal: Keep food trucks in business.*
