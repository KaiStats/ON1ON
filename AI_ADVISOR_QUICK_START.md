# 🚀 AI Revenue Advisor - Quick Start Guide

## Accessing the Dashboard

**From Main Dashboard:**
1. Look for the **"AI Revenue Advisor"** featured section (green gradient card)
2. Click **"View All Alerts"** button
3. Or click the **"AI Advisor"** quick action button (sparkles icon)

**Direct URL:**
- Navigate to: `http://localhost:5173/ai-advisor` (dev)
- Or: `https://on1on.live/ai-advisor` (production)

---

## Generating Demo Data

### Option 1: Browser Console (Quick)

1. Open browser console (F12 or Cmd+Option+J)
2. Paste and run:

```javascript
// Generate demo alerts for current user
const userId = 'YOUR_USER_ID'; // Get from auth context or profile
await fetch('YOUR_SUPABASE_URL/rest/v1/rpc/generate_demo_alerts', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_TOKEN'
  },
  body: JSON.stringify({ user_id: userId })
});

// Or manually insert demo data
const demoAlerts = [
  {
    user_id: userId,
    alert_type: 'pricing',
    title: 'Carnitas Tacos Underpriced',
    description: 'Your carnitas tacos are $2 below competitor average...',
    impact_amount: 8200,
    priority: 5,
    status: 'new'
  }
  // ... more alerts
];

const { data, error } = await supabase
  .from('ai_revenue_alerts')
  .insert(demoAlerts);
```

### Option 2: SQL Insert (Database)

Run this in Supabase SQL Editor:

```sql
-- Replace 'YOUR_USER_ID' with actual user ID from user_profiles table
INSERT INTO ai_revenue_alerts (user_id, alert_type, title, description, impact_amount, priority, status) VALUES
('YOUR_USER_ID', 'pricing', 'Carnitas Tacos Underpriced', 'Your carnitas tacos are $2 below competitor average. Based on analysis of 47 nearby trucks, competitors charge $12-14. You charge $10. Increase to $12 for +$8,200/month revenue.', 8200, 5, 'new'),
('YOUR_USER_ID', 'location', 'High-Traffic Location Available', 'Arts District corner spot (Main & 3rd) has 3x your current foot traffic. Available Tue-Thu lunch hours. Net gain: $9,600/month.', 9600, 4, 'new'),
('YOUR_USER_ID', 'permit', 'Health Permit Renewal Due Soon', 'Your health permit expires in 18 days. Renewal takes 5-7 business days. Late = $2,500 fine + shutdown. Act now!', 2500, 5, 'new'),
('YOUR_USER_ID', 'event', 'Life is Beautiful Festival Opportunity', 'Festival vendor spot available. 200K+ attendees, $15-20K revenue potential. Application deadline: July 15.', 17500, 4, 'new'),
('YOUR_USER_ID', 'violation', 'Parking Restriction Risk', 'Your spot (Fremont & 6th) requires special permit on weekends. Risk: $800 citation. Solution: Move 2 blocks east.', 1150, 3, 'new'),
('YOUR_USER_ID', 'weather', 'Optimal Weather Window', 'Perfect weather Wed-Fri: 72-75°F. Historical data shows 40% higher sales. Stock extra inventory!', 1800, 3, 'new'),
('YOUR_USER_ID', 'menu', 'Trending Item: Birria', 'Birria items trending +340% in Vegas. Only 12% of trucks offer it. Add birria tacos at $13-15 for +$11K/month.', 11000, 4, 'new'),
('YOUR_USER_ID', 'competition', 'Breakfast Hours Gap', 'Only 3 of 23 nearby trucks operate breakfast. 8K+ office workers nearby. 30 customers/morning = $5K/month net.', 5000, 3, 'new');
```

### Option 3: TypeScript Utility (Recommended)

Create a test page or button:

```typescript
import { generateDemoAlerts } from '../lib/demoAlerts';
import { useAuth } from '../contexts/AuthContext';

function DemoDataButton() {
  const { user, profile } = useAuth();

  const handleGenerateDemo = async () => {
    if (!user) {
      alert('Please log in first');
      return;
    }

    try {
      await generateDemoAlerts(user.id, profile?.truck_name);
      alert('Demo alerts generated! Refresh to see them.');
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate demo data');
    }
  };

  return (
    <button onClick={handleGenerateDemo}>
      Generate Demo Alerts
    </button>
  );
}
```

---

## Using the Dashboard

### Filtering Alerts

**By Type:**
- Click filter buttons: All, Pricing, Location, Event, Permit, Violation
- Only alerts of that type will display

**By Status:**
- All: Shows everything
- New: Only unread alerts
- Completed: Alerts you've acted on

**By Sort:**
- Priority: Critical (5) → Info (1)
- Impact: Highest $ → Lowest $
- Date: Newest → Oldest

### Taking Action

**Mark as Complete:**
1. Click "Mark as Done" button
2. Alert changes status to "Completed"
3. Checkmark badge appears
4. Alert is dimmed but still visible

**Dismiss an Alert:**
1. Click the X button (top right)
2. Alert is removed from view
3. Status set to "dismissed" in database

**Follow Action Link:**
1. Click "Take Action" button (if available)
2. Opens external URL in new tab
3. Complete the action
4. Return and mark as complete

### Reading Alerts

**Short Description:**
- First 120 characters visible by default

**Full Description:**
- Click "Read more" to expand
- Click "Show less" to collapse

**Key Info:**
- Impact Amount: Green $ number
- Priority: Color-coded badge
- Status: NEW or COMPLETED badge
- Alert Type: Icon color

---

## Alert Priority Guide

**Critical (5) - Red**
- Act within 24-48 hours
- High financial risk or deadline
- Example: Permit expires, $2,500 fine risk

**High (4) - Yellow**
- Act within 1 week
- Significant revenue opportunity
- Example: Festival vendor spot, $17K revenue

**Medium (3) - Cyan**
- Act within 2-4 weeks
- Moderate impact
- Example: Better location available

**Low (2) - Gray**
- Act when convenient
- Small improvement
- Example: Menu optimization

**Info (1) - Light Gray**
- FYI, no action required
- General tips
- Example: Industry trends

---

## Alert Types & Icons

| Type | Icon | Color | Examples |
|------|------|-------|----------|
| Pricing | $ | Green | Underpriced items, pricing experiments |
| Location | Pin | Cyan | Better spots, high-traffic areas |
| Permit | Document | Pink | Renewals, new permits, deadlines |
| Event | Calendar | Yellow | Festivals, markets, catering gigs |
| Violation | Triangle | Red | Citations, parking issues, violations |
| Weather | Cloud | Blue | Optimal weather, storm warnings |
| Competition | Users | Pink | Competitor gaps, market opportunities |
| Menu | Utensils | Green | Trending items, menu optimization |
| Staffing | Users | Yellow | Hiring needs, shift optimization |

---

## Dashboard Statistics

**Total Alerts:**
- Count of all alerts in database

**New:**
- Unread/unacted alerts

**Completed:**
- Alerts marked as "acted_on"

**Potential Revenue:**
- Sum of impact_amount for all non-completed alerts
- Updates as you complete alerts

---

## Troubleshooting

### No Alerts Showing

**Check:**
1. Are you logged in?
2. Have you generated demo data?
3. Are filters too restrictive? Try "All" + "All Status"
4. Check browser console for errors

**Fix:**
```javascript
// Check if user has alerts
const { data, error } = await supabase
  .from('ai_revenue_alerts')
  .select('*')
  .eq('user_id', 'YOUR_USER_ID');

console.log('Alerts:', data);
```

### Can't Update Alert Status

**Check:**
1. Are you authenticated?
2. Do you own the alert (user_id matches)?
3. Is RLS policy blocking you?

**Fix:**
```sql
-- Check RLS policies
SELECT * FROM pg_policies WHERE tablename = 'ai_revenue_alerts';

-- Test policy
SELECT * FROM ai_revenue_alerts WHERE user_id = auth.uid();
```

### Refresh Button Not Working

**Check:**
1. Network tab for API errors
2. Console for JavaScript errors
3. Supabase connection status

**Fix:**
- Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
- Clear cache and reload

---

## Best Practices

### For Testing

1. Generate demo alerts on fresh account
2. Test all filters one by one
3. Complete 2-3 alerts
4. Dismiss 1 alert
5. Refresh and verify persistence
6. Check mobile responsiveness

### For Production

1. Set up automated alert generation (Phase 6)
2. Configure email notifications for critical alerts
3. Monitor completion rates
4. Track revenue impact of recommendations
5. A/B test alert copy for engagement
6. Review alert relevance weekly

### For Users

1. Check AI Advisor daily or weekly
2. Sort by "impact" to prioritize high-value opportunities
3. Filter by "new" to see fresh recommendations
4. Act on critical (priority 5) alerts immediately
5. Dismiss irrelevant alerts to keep dashboard clean
6. Use action URLs for quick navigation

---

## API Reference

### Fetch Alerts

```typescript
const { data: alerts, error } = await supabase
  .from('ai_revenue_alerts')
  .select('*')
  .eq('user_id', userId)
  .order('priority', { ascending: false });
```

### Create Alert

```typescript
const { data, error } = await supabase
  .from('ai_revenue_alerts')
  .insert({
    user_id: userId,
    alert_type: 'pricing',
    title: 'Test Alert',
    description: 'Description here',
    impact_amount: 5000,
    priority: 4,
    status: 'new',
    action_url: 'https://example.com',
    metadata: { source: 'manual' }
  });
```

### Update Status

```typescript
const { error } = await supabase
  .from('ai_revenue_alerts')
  .update({ status: 'acted_on' })
  .eq('id', alertId)
  .eq('user_id', userId); // Security check
```

### Delete Alert

```typescript
const { error } = await supabase
  .from('ai_revenue_alerts')
  .delete()
  .eq('id', alertId)
  .eq('user_id', userId); // Security check
```

---

## FAQ

**Q: How often are alerts generated?**
A: Currently manual (demo data). Phase 6 will add automated daily generation.

**Q: Can I customize alert priorities?**
A: Not yet. Future feature: User preference learning.

**Q: Do alerts expire?**
A: Yes, if `expires_at` is set. Expired alerts are auto-hidden (future feature).

**Q: Can I share alerts with my team?**
A: Take a screenshot for now. Team sharing coming in Phase 7.

**Q: How is impact amount calculated?**
A: Conservative estimates based on market data, competitor analysis, and historical trends.

**Q: Are alerts personalized?**
A: Demo data is generic. Real AI alerts (Phase 6) will be personalized to your truck, location, and menu.

---

## Support

**Issues:**
- Check browser console for errors
- Verify Supabase connection
- Confirm RLS policies are correct
- Test with demo data first

**Feature Requests:**
- Location-specific alerts
- POS integration for real-time data
- Mobile app notifications
- Alert analytics dashboard

---

## 🎉 You're All Set!

The AI Revenue Advisor is now ready to help you discover and capture revenue opportunities!

**Next:** Generate demo data and explore the dashboard.
