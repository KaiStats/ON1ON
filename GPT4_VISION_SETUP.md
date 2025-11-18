# GPT-4 Vision API Setup & Usage Guide

## Overview

The OpenAI GPT-4 Vision API (`gpt-4o` model) is integrated for analyzing food truck photos and generating revenue optimization insights.

## Configuration

### 1. OpenAI Package
Already installed in `package.json`:
```json
"openai": "^6.8.1"
```

### 2. API Key Setup
Your OpenAI API key is configured in `.env`:
```bash
VITE_OPENAI_API_KEY=sk-proj-...
```

**IMPORTANT:** Never commit `.env` to version control. The API key is sensitive.

### 3. Client Configuration
Location: `src/lib/openai.ts`

The OpenAI client is configured with:
- API Key from environment variable
- Browser support enabled (`dangerouslyAllowBrowser: true`)
- Model: `gpt-4o` (GPT-4 with vision capabilities)

## Main Functions

### `analyzePhotos()`

Analyzes 3 food truck photos and returns structured insights.

**Input:**
```typescript
interface PhotoAnalysisInput {
  menuPhotoUrl: string;
  interiorPhotoUrl: string;
  exteriorPhotoUrl: string;
  businessContext?: {
    name?: string;
    location?: string;
    businessType?: string;
  };
}
```

**Output:**
```typescript
interface PhotoAnalysisResult {
  menuItems: MenuItem[];
  observations: {
    interior: string[];
    exterior: string[];
    menu: string[];
  };
  revenueOpportunities: RevenueOpportunity[];
  efficiencyScore: number;
  summary: string;
  confidence: number;
}
```

**Usage Example:**
```typescript
import { analyzePhotos } from '../lib/openai';

const result = await analyzePhotos({
  menuPhotoUrl: 'https://example.com/menu.jpg',
  interiorPhotoUrl: 'https://example.com/interior.jpg',
  exteriorPhotoUrl: 'https://example.com/exterior.jpg',
  businessContext: {
    name: 'Tacos El Gordo',
    location: 'Las Vegas, NV',
    businessType: 'food truck',
  },
});

console.log(`Found ${result.menuItems.length} menu items`);
console.log(`Efficiency Score: ${result.efficiencyScore}/100`);
console.log(`Opportunities: ${result.revenueOpportunities.length}`);
```

### `generateExecutiveReport()`

Generates a comprehensive executive summary report from analysis data.

**Input:**
```typescript
function generateExecutiveReport(
  analysisData: PhotoAnalysisResult,
  additionalContext?: string
): Promise<string>
```

**Usage Example:**
```typescript
import { analyzePhotos, generateExecutiveReport } from '../lib/openai';

const analysis = await analyzePhotos({...});
const report = await generateExecutiveReport(analysis);

console.log(report);
```

## Features

### Vision Analysis
- **Menu Detection:** Extracts menu items with prices, categories, and descriptions
- **Interior Assessment:** Analyzes kitchen equipment, workflow, and operational efficiency
- **Exterior Evaluation:** Reviews branding, customer area, and overall presentation

### Revenue Opportunities
Each opportunity includes:
- Issue description
- Current state analysis
- Specific recommendation
- Estimated annual impact ($)
- Priority level (high/medium/low)
- Implementation difficulty (easy/medium/hard)
- Category (pricing/menu/operations/marketing/efficiency)

### Scoring
- **Efficiency Score:** 0-100 rating of overall business efficiency
- **Confidence Level:** 0-1 indicating AI confidence in the analysis

## Testing

### Test Page: `/test-gpt-vision`

Access the GPT-4 Vision test page:
1. Navigate to `/test` in the app
2. Click "Test GPT-4 Vision API"
3. Enter photo URLs and business details
4. Click "Analyze Photos"
5. View detailed results and executive report

**Test with sample photos:**
- Use publicly accessible image URLs
- Ensure photos are high quality
- Include clear menu with visible prices
- Show interior kitchen/equipment
- Display exterior/branding

## API Costs

**GPT-4o Pricing (as of 2024):**
- Input: $5.00 per 1M tokens
- Output: $15.00 per 1M tokens
- Images: ~$0.01-0.03 per image (high detail)

**Per Analysis Estimate:**
- 3 photos at high detail: ~$0.03-0.09
- Text tokens (4000 max output): ~$0.02-0.05
- **Total per scan: ~$0.05-0.15**

**Monthly Estimates:**
- 100 scans: ~$5-15
- 1,000 scans: ~$50-150
- 10,000 scans: ~$500-1,500

## Best Practices

### Photo Quality
- **Resolution:** At least 1024x1024 for best results
- **Lighting:** Good lighting improves text recognition
- **Focus:** Clear, sharp images work best
- **Angles:** Straight-on shots better than angled

### Menu Photos
- ✓ All prices visible
- ✓ Menu items clearly readable
- ✓ Good contrast and lighting
- ✗ Avoid glare or reflections
- ✗ Don't crop important items

### Interior Photos
- ✓ Show cooking equipment
- ✓ Include storage areas
- ✓ Display work surfaces
- ✓ Capture overall layout

### Exterior Photos
- ✓ Full truck/setup visible
- ✓ Show customer service area
- ✓ Include signage/branding
- ✓ Capture surrounding context

## Error Handling

Common errors and solutions:

### "No response from GPT-4 Vision"
- Check API key is valid
- Verify internet connection
- Check OpenAI API status

### "Invalid response structure"
- Usually indicates model returned unexpected format
- Retry the request
- Check if photos are accessible

### "Failed to fetch"
- CORS issues with photo URLs
- Use Supabase storage for reliability
- Ensure URLs are publicly accessible

### Rate Limiting
OpenAI rate limits vary by tier:
- **Free tier:** 3 RPM (requests per minute)
- **Tier 1 ($5+):** 500 RPM
- **Tier 2 ($50+):** 5,000 RPM

Implement retry logic with exponential backoff for production.

## Integration with Revenue Auditor

The GPT-4 Vision analysis integrates with the Revenue Auditor page:

```typescript
// In RevenueAuditor.tsx
import { analyzePhotos } from '../lib/openai';

const result = await analyzePhotos({
  menuPhotoUrl: uploadedMenuUrl,
  interiorPhotoUrl: uploadedInteriorUrl,
  exteriorPhotoUrl: uploadedExteriorUrl,
  businessContext: {
    name: userProfile.truck_name,
    location: 'Las Vegas, NV',
  },
});

// Store in database
await supabase.from('revenue_scans').insert({
  user_id: user.id,
  menu_items: result.menuItems,
  revenue_opportunities: result.revenueOpportunities,
  efficiency_score: result.efficiencyScore,
  ...
});
```

## Security Notes

⚠️ **CRITICAL:** The OpenAI API key is exposed in the browser with `dangerouslyAllowBrowser: true`.

**For Production:**
1. Move API calls to Edge Functions (server-side)
2. Never expose API keys in client-side code
3. Implement rate limiting per user
4. Add request authentication
5. Monitor usage and costs

**Recommended Architecture:**
```
Browser → Supabase Edge Function → OpenAI API
```

This keeps the API key secure on the server side.

## Monitoring

Track GPT-4 Vision usage:
1. OpenAI Dashboard: https://platform.openai.com/usage
2. Set up usage alerts
3. Monitor costs daily during testing
4. Implement usage quotas per user

## Support

- OpenAI Docs: https://platform.openai.com/docs/guides/vision
- API Reference: https://platform.openai.com/docs/api-reference/chat
- Status Page: https://status.openai.com/
- Community: https://community.openai.com/
