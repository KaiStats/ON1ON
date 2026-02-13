# Dashboard Critical Fix - Remove Dummy Data

## Problem
New users who skip onboarding see hardcoded dummy data instead of an empty state.

## Files to Modify
1. `/tmp/cc-agent/61468358/project/src/pages/Dashboard.tsx`

## Changes Required

### Change 1: Fix Hardcoded Monthly Revenue (Line 106)

**BEFORE:**
```typescript
setStats({
  monthlyRevenue: 12000,  // ❌ ALWAYS HARDCODED
  potentialLoss: latestScan?.total_annual_loss || 14287,
  activeRecommendations: latestScan?.leaks?.length || 7,
  roiFromON1ON: totalLoss * 0.65,
});
```

**AFTER:**
```typescript
setStats({
  monthlyRevenue: profile?.monthly_revenue || 0,  // ✅ From user profile or 0
  potentialLoss: latestScan?.total_annual_loss || 0,  // ✅ No dummy fallback
  activeRecommendations: latestScan?.leaks?.length || 0,  // ✅ Real count or 0
  roiFromON1ON: totalLoss * 0.65,
});
```

### Change 2: Fetch Real Revenue Leaks (Lines 135-154)

**BEFORE:**
```typescript
const revenueLeaks = [
  {
    item: 'Tacos underpriced',  // ❌ HARDCODED
    currentPrice: 4.0,
    suggestedPrice: 5.5,
    monthlyGain: 450,
  },
  {
    item: 'No event marketing',
    currentPrice: 0,
    suggestedPrice: 0,
    monthlyGain: 800,
  },
  {
    item: 'Peak hour missed',
    currentPrice: 0,
    suggestedPrice: 0,
    monthlyGain: 600,
  },
];
```

**AFTER:**
```typescript
// Fetch from latest scan results or empty array
const revenueLeaks = React.useMemo(() => {
  if (!scans || scans.length === 0) return [];

  const latestScan = scans[0];
  const results = latestScan.scan_results as any;

  if (!results?.leaks) return [];

  return results.leaks.slice(0, 3).map((leak: any) => ({
    item: leak.item_name || 'Unknown',
    currentPrice: leak.current_price || 0,
    suggestedPrice: leak.suggested_price || 0,
    monthlyGain: leak.monthly_impact || 0,
  }));
}, [scans]);
```

### Change 3: Remove Hardcoded Opportunities (Lines 176-195)

**BEFORE:**
```typescript
const upcomingOpportunities = [
  {
    event: 'First Friday Arts District',  // ❌ HARDCODED
    date: upcomingDates[0],
    potential: 1200,
    permitStatus: 'approved',
  },
  // ... more hardcoded events
];
```

**AFTER:**
```typescript
// For now, show empty array until events API is connected
// TODO: Connect to real events API when available
const upcomingOpportunities: any[] = [];
```

### Change 4: Remove Hardcoded Insights (Lines 197-216)

**BEFORE:**
```typescript
const recentInsights = [
  {
    type: 'revenue',
    insight: 'Competitor increased taco prices to $5.50 - you can too',  // ❌ FAKE
    date: '2 days ago',
    confidence: 92,
  },
  // ... more fake insights
];
```

**AFTER:**
```typescript
// Fetch from AI alerts or empty array
const recentInsights = React.useMemo(() => {
  // alerts state is already fetched in useEffect (line 73)
  return alerts.slice(0, 3).map(alert => ({
    type: alert.alert_type || 'info',
    insight: alert.message || '',
    date: new Date(alert.created_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    }),
    confidence: alert.confidence_score || 0,
  }));
}, [alerts]);
```

### Change 5: Add Empty State Check (Line 233)

**BEFORE:**
```typescript
if (isNewUser) {
  return (
    <OnboardingDashboard
      userName={profile?.truck_name || 'there'}
      onStartUpload={onNavigateToMyReports}
      onConnectData={onNavigateToMyReports}
      onSetGoals={onNavigateToAccountSettings}
      onSkip={() => setIsNewUser(false)}  // ❌ CRITICAL BUG
    />
  );
}
```

**AFTER:**
```typescript
// Show onboarding if new user OR no scans exist
if (isNewUser || (scans && scans.length === 0)) {
  return (
    <OnboardingDashboard
      userName={profile?.truck_name || 'there'}
      onStartUpload={onNavigateToMyReports}
      onConnectData={onNavigateToMyReports}
      onSetGoals={onNavigateToAccountSettings}
      onSkip={() => {
        // Don't bypass onboarding if no data exists
        if (scans && scans.length === 0) {
          // Show empty state instead
          alert('Please complete your first revenue scan to see your dashboard.');
          onNavigateToMyReports();
        } else {
          setIsNewUser(false);
        }
      }}
    />
  );
}
```

### Change 6: Add Empty State UI for Widgets (Lines 360-477)

**Revenue Leaks Widget - BEFORE:**
```typescript
<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
  <h3 className="text-lg font-bold text-gray-900 mb-4">
    Revenue Leaks to Fix
  </h3>
  {revenueLeaks.map((leak, index) => (
    // ... always renders hardcoded data
  ))}
</div>
```

**Revenue Leaks Widget - AFTER:**
```typescript
<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
  <h3 className="text-lg font-bold text-gray-900 mb-4">
    Revenue Leaks to Fix
  </h3>
  {revenueLeaks.length > 0 ? (
    revenueLeaks.map((leak, index) => (
      // ... renders real data
    ))
  ) : (
    <div className="text-center py-12">
      <TrendingDown className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <p className="text-gray-500 mb-4">
        No revenue analysis yet
      </p>
      <button
        onClick={onNavigateToMyReports}
        className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
      >
        Run Your First Scan
      </button>
    </div>
  )}
</div>
```

**Upcoming Opportunities Widget - AFTER:**
```typescript
<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
  <h3 className="text-lg font-bold text-gray-900 mb-4">
    Upcoming Opportunities
  </h3>
  {upcomingOpportunities.length > 0 ? (
    upcomingOpportunities.map((opp, index) => (
      // ... renders real data
    ))
  ) : (
    <div className="text-center py-12">
      <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <p className="text-gray-500 mb-4">
        No upcoming events yet
      </p>
      <p className="text-sm text-gray-400">
        We'll notify you when we find opportunities in your area
      </p>
    </div>
  )}
</div>
```

**Recent Insights Widget - AFTER:**
```typescript
<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
  <h3 className="text-lg font-bold text-gray-900 mb-4">
    Recent Insights
  </h3>
  {recentInsights.length > 0 ? (
    recentInsights.map((insight, index) => (
      // ... renders real data
    ))
  ) : (
    <div className="text-center py-12">
      <Lightbulb className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <p className="text-gray-500 mb-4">
        No insights yet
      </p>
      <p className="text-sm text-gray-400">
        Our AI will analyze your data and provide actionable insights
      </p>
    </div>
  )}
</div>
```

## Complete Fixed Code Section

Here's the complete fixed section (lines 105-216):

```typescript
// Fix 1: Use real monthly revenue from profile
setStats({
  monthlyRevenue: profile?.monthly_revenue || 0,
  potentialLoss: latestScan?.total_annual_loss || 0,
  activeRecommendations: latestScan?.leaks?.length || 0,
  roiFromON1ON: totalLoss * 0.65,
});

// ... existing code ...

// Fix 2: Fetch real revenue leaks from scan results
const revenueLeaks = React.useMemo(() => {
  if (!scans || scans.length === 0) return [];

  const latestScan = scans[0];
  const results = latestScan.scan_results as any;

  if (!results?.leaks) return [];

  return results.leaks.slice(0, 3).map((leak: any) => ({
    item: leak.item_name || 'Unknown',
    currentPrice: leak.current_price || 0,
    suggestedPrice: leak.suggested_price || 0,
    monthlyGain: leak.monthly_impact || 0,
  }));
}, [scans]);

// Fix 3: Empty array for opportunities (connect to real API later)
const upcomingOpportunities: any[] = [];

// Fix 4: Fetch real insights from alerts
const recentInsights = React.useMemo(() => {
  if (!alerts || alerts.length === 0) return [];

  return alerts.slice(0, 3).map(alert => ({
    type: alert.alert_type || 'info',
    insight: alert.message || '',
    date: new Date(alert.created_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    }),
    confidence: alert.confidence_score || 0,
  }));
}, [alerts]);
```

## Testing Checklist

After implementing these changes:

- [ ] New user signup → Should NOT see any hardcoded data
- [ ] Skip onboarding with no scans → Should be prompted to run first scan
- [ ] User with scans → Should see ONLY real data from their scans
- [ ] Empty widgets → Should show empty state with clear CTA
- [ ] All numbers should be 0 or real values, never hardcoded

## Expected Behavior

### New User (No Scans)
- Monthly Revenue: $0
- Potential Loss: $0
- Active Recommendations: 0
- Revenue Leaks: Empty state with "Run Your First Scan" button
- Upcoming Opportunities: Empty state
- Recent Insights: Empty state

### User with Scans
- Monthly Revenue: Real value from user profile
- Potential Loss: Real value from latest scan
- Active Recommendations: Real count from scan
- Revenue Leaks: Top 3 leaks from scan results
- Upcoming Opportunities: Empty (until events API connected)
- Recent Insights: Top 3 alerts from database

## Time to Implement
Estimated: 2-3 hours including testing
