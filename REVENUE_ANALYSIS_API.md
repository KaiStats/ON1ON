# Revenue Analysis API Documentation

## Overview

The Revenue Analysis function uses GPT-4 Vision to analyze 3 food truck photos and identify specific, actionable revenue leaks with realistic dollar impact estimates.

## Core Function: `analyzePhotos()`

### Location
`src/lib/revenueAnalysis.ts`

### Function Signature
```typescript
async function analyzePhotos(
  menuPhotoUrl: string,
  interiorPhotoUrl: string,
  exteriorPhotoUrl: string,
  retryCount?: number
): Promise<RevenueAnalysisResult>
```

### Input Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `menuPhotoUrl` | string | Yes | Public URL to menu photo (must be accessible) |
| `interiorPhotoUrl` | string | Yes | Public URL to interior/kitchen photo |
| `exteriorPhotoUrl` | string | Yes | Public URL to exterior/setup photo |
| `retryCount` | number | No | Internal retry counter (default: 0) |

### Return Type

```typescript
interface RevenueAnalysisResult {
  totalAnnualLoss: number;      // Total revenue loss ($5,000-$15,000)
  efficiencyScore: number;       // Score 0-100 (100 = perfect)
  leaks: RevenueLeak[];          // Array of 5-7 leaks
}

interface RevenueLeak {
  category: 'menu' | 'operations' | 'branding' | 'layout';
  issue: string;                 // Concise issue name (5 words max)
  annualLoss: number;            // Realistic dollar amount ($800-$4,000)
  explanation: string;           // 2-3 sentences explaining the issue
  fix: string;                   // Specific actionable fix
  costToFix: string;             // Dollar range or 'Free'
  timeToFix: '1 day' | '3 days' | '1 week' | '2 weeks';
  difficulty: 'easy' | 'medium' | 'hard';
  priority: 'high' | 'medium' | 'low';
}
```

## AI Prompt Strategy

The function sends a detailed prompt to GPT-4 Vision that:

### 1. Sets Expert Context
"You are an expert food truck revenue consultant with 15+ years experience in Las Vegas"

### 2. Photo Analysis Instructions

**Menu Photo:**
- Underpriced items vs. Vegas market rates (tacos $10-13, burritos $12-15)
- Missing upsell opportunities (combos, add-ons, drinks)
- Slow-moving items (complex prep, low margin)
- No premium options (60%+ markup items)
- Poor menu psychology (no anchoring, wrong layout)

**Interior/Kitchen Photo:**
- Inefficient equipment placement
- Underutilized equipment
- Prep workflow issues
- Missing speed-boosting tools
- Outdated equipment

**Exterior/Setup Photo:**
- Weak branding/signage
- Poor customer flow
- Missing revenue streams (merchandise, catering)
- Underutilized space
- Missing urgency/FOMO elements

### 3. Output Requirements
- Exactly 5-7 leaks (enforced by validation)
- Specific details from photos (not generic advice)
- Realistic dollar amounts with justification
- Focus on quick wins (cheap/free fixes first)
- Total loss $8K-$14K (typical range)

## Validation & Error Handling

### Response Validation
```typescript
function validateAnalysisResult(data: any): boolean
```

Checks:
- ✓ `totalAnnualLoss` is number between $5,000-$15,000
- ✓ `efficiencyScore` is number between 0-100
- ✓ `leaks` is array with 5-7 items
- ✓ Each leak has valid category, timeframe, difficulty, priority
- ✓ Each leak's `annualLoss` is between $800-$4,000
- ✓ All required string fields are present and non-empty

### Error Handling Flow

1. **Invalid JSON Response**
   - Logs parse error
   - Retries once (if retryCount < 1)
   - Returns default error response after retry

2. **Validation Failure**
   - Logs validation details
   - Retries once
   - Returns default error response

3. **API Errors**
   - Catches network/API errors
   - Retries once with 2-second delay
   - Returns default error response

### Default Error Response
When all retries fail, returns a helpful response asking for better photos:
```typescript
{
  totalAnnualLoss: 9500,
  efficiencyScore: 65,
  leaks: [
    {
      category: 'menu',
      issue: 'No visible pricing strategy',
      annualLoss: 2400,
      explanation: 'Unable to analyze menu pricing from photos...',
      fix: 'Share clearer menu photos for detailed analysis',
      costToFix: 'Free',
      timeToFix: '1 day',
      difficulty: 'easy',
      priority: 'high'
    },
    // ... 4 more similar items
  ]
}
```

## Database Integration

### Create Pending Scan
```typescript
const scanId = await createPendingScan(userId, photoUrls);
```

Creates a record with:
- `status: 'pending'`
- Photo URLs
- User ID
- Timestamp

### Save Analysis Results
```typescript
await saveAnalysisResults(userId, scanId, analysisResult, photoUrls);
```

Updates the scan record with:
- `status: 'completed'`
- `leaks: jsonb`
- `total_annual_loss: numeric`
- `efficiency_score: integer`
- `completed_at: timestamptz`

### Handle Failure
```typescript
await supabase
  .from('revenue_scans')
  .update({
    status: 'failed',
    error_message: errorMessage
  })
  .eq('id', scanId);
```

## Usage Example

### Complete Flow
```typescript
import { analyzePhotos, createPendingScan, saveAnalysisResults } from './lib/revenueAnalysis';

async function runRevenueAnalysis(
  userId: string,
  menuUrl: string,
  interiorUrl: string,
  exteriorUrl: string
) {
  // 1. Create pending scan
  const scanId = await createPendingScan(userId, {
    menu: menuUrl,
    interior: interiorUrl,
    exterior: exteriorUrl,
  });

  try {
    // 2. Run AI analysis
    const result = await analyzePhotos(menuUrl, interiorUrl, exteriorUrl);

    // 3. Save results
    await saveAnalysisResults(userId, scanId, result, {
      menu: menuUrl,
      interior: interiorUrl,
      exterior: exteriorUrl,
    });

    // 4. Return results
    return result;

  } catch (error) {
    // 5. Handle failure
    await supabase
      .from('revenue_scans')
      .update({
        status: 'failed',
        error_message: error.message
      })
      .eq('id', scanId);

    throw error;
  }
}
```

### Display Results
```typescript
// Format currency
import { formatCurrency } from './lib/revenueAnalysis';
console.log(formatCurrency(9500)); // "$9,500"

// Get priority badge color
import { getPriorityColor } from './lib/revenueAnalysis';
const badgeClass = getPriorityColor('high'); // "bg-red-100 text-red-700 border-red-200"

// Get category icon
import { getCategoryIcon } from './lib/revenueAnalysis';
const icon = getCategoryIcon('menu'); // "📋"
```

## Performance & Costs

### API Costs
- **GPT-4o per analysis:** ~$0.05-$0.15
  - 3 high-detail images: ~$0.03-$0.09
  - Text tokens (~2000): ~$0.02-$0.05
  - Response (~1500 tokens): ~$0.01

### Response Time
- **Average:** 15-30 seconds
- **Upload photos:** 5-10 seconds
- **GPT-4 Vision processing:** 10-20 seconds
- **Save to database:** <1 second

### Rate Limits
- Free tier: 3 requests/minute
- Tier 1: 500 requests/minute
- Implement queue system for scale

## Best Practices

### 1. Photo Quality
✓ High resolution (1024x1024+)
✓ Good lighting and focus
✓ All text clearly readable
✓ Straight-on angles

### 2. Error Messages
✓ User-friendly language
✓ Actionable next steps
✓ Don't expose API errors
✓ Log detailed errors for debugging

### 3. Result Display
✓ Prioritize high-impact leaks first
✓ Show quick wins prominently
✓ Use color coding for priority
✓ Make fixes actionable and specific

### 4. Database
✓ Always create pending record first
✓ Update status on success/failure
✓ Store error messages for debugging
✓ Add timestamps for analytics

## Testing

### Test with Sample Data
```typescript
// Use test photos
const result = await analyzePhotos(
  'https://example.com/test-menu.jpg',
  'https://example.com/test-interior.jpg',
  'https://example.com/test-exterior.jpg'
);

console.log('Total Loss:', formatCurrency(result.totalAnnualLoss));
console.log('Efficiency:', result.efficiencyScore);
console.log('Leaks:', result.leaks.length);

result.leaks.forEach(leak => {
  console.log(`- ${leak.issue}: ${formatCurrency(leak.annualLoss)}/year`);
  console.log(`  Fix: ${leak.fix}`);
  console.log(`  Cost: ${leak.costToFix}, Time: ${leak.timeToFix}`);
});
```

### Validation Tests
```typescript
// Test validation
const testData = {
  totalAnnualLoss: 12000,
  efficiencyScore: 72,
  leaks: [ /* 5-7 leaks */ ]
};

if (validateAnalysisResult(testData)) {
  console.log('✓ Validation passed');
} else {
  console.log('✗ Validation failed');
}
```

## Troubleshooting

### Issue: "No response from GPT-4 Vision"
**Cause:** API connection failure or timeout
**Solution:** Check internet connection, verify API key, check OpenAI status

### Issue: "Response validation failed"
**Cause:** GPT-4 returned unexpected format
**Solution:** Function auto-retries once, then returns safe default

### Issue: Photos not accessible
**Cause:** URLs not publicly accessible
**Solution:** Ensure Supabase storage bucket is public, URLs are correct

### Issue: Generic/vague leaks
**Cause:** Poor photo quality or unclear images
**Solution:** Prompt emphasizes specificity, but better photos = better results

### Issue: Unrealistic dollar amounts
**Cause:** Prompt constraints not followed
**Solution:** Validation enforces ranges, rejected responses trigger retry

## Security Notes

⚠️ **API Key Exposure:** Currently using `dangerouslyAllowBrowser: true`

**For Production:**
1. Move to Supabase Edge Functions
2. Never expose OpenAI API key in client
3. Implement per-user rate limiting
4. Add authentication to all API calls
5. Monitor costs and usage

## Future Enhancements

### Potential Improvements
1. **Multi-model ensemble:** Combine Claude Vision + GPT-4 Vision
2. **Web search integration:** Fetch real-time market data
3. **Historical tracking:** Compare scans over time
4. **A/B testing:** Test different prompt strategies
5. **Confidence scoring:** Rate certainty of each leak
6. **Photo quality checks:** Validate photos before analysis

### Metrics to Track
- Average efficiency score
- Most common leak categories
- Average time to fix by category
- Conversion rate (scans → implementations)
- ROI for users who implement fixes
