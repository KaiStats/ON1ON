# VIOLATION SCANNER - QUICK START GUIDE

## Overview

The ON1ON Violation Scanner uses Claude Vision AI to automatically detect Las Vegas SNHD violations in food truck photos. It references a comprehensive database of 13 violation types and provides detailed fix instructions.

---

## How to Use

### 1. Access Violation Reference
Users can browse the complete violation database:
- Navigate to Dashboard → "Violation Reference" button
- Or visit: `/violation-database`

### 2. Scan Photos for Violations

#### API Endpoint
```
POST https://your-project.supabase.co/functions/v1/food-truck-violation-scan
```

#### Headers Required
```
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
Content-Type: application/json
```

#### Request Body
```json
{
  "photos": [
    {
      "url": "https://supabase-storage-url/menu.jpg",
      "type": "menu"
    },
    {
      "url": "https://supabase-storage-url/interior.jpg",
      "type": "interior"
    },
    {
      "url": "https://supabase-storage-url/exterior.jpg",
      "type": "exterior"
    }
  ],
  "truckInfo": {
    "name": "Tacos El Guapo",
    "location": "Las Vegas, NV"
  }
}
```

#### Response
```json
{
  "violations": [
    {
      "violation_number": 1,
      "violation_name": "Missing allergen warnings on menu",
      "confidence": 0.85,
      "evidence": "Menu board shows food items and prices but no allergen warnings visible anywhere.",
      "severity": "minor",
      "fine_amount": "$200",
      "estimated_fix_time": "30 minutes",
      "estimated_fix_cost": "$15"
    },
    {
      "violation_number": 4,
      "violation_name": "Expired Permits Displayed",
      "confidence": 0.92,
      "evidence": "Permit visible on window shows expiration date of 12/31/2023.",
      "severity": "major",
      "fine_amount": "$300 + must renew immediately",
      "estimated_fix_time": "2 weeks",
      "estimated_fix_cost": "$385-660"
    }
  ],
  "summary": {
    "totalViolations": 2,
    "totalDemerits": 6,
    "isShutdownRisk": false,
    "estimatedTotalFines": 500,
    "severity": "medium"
  },
  "timestamp": "2024-12-25T15:30:00.000Z"
}
```

---

## Violation Database

### All 13 Violations

1. **Missing Allergen Warnings** (2 demerits, minor)
   - Fine: $200
   - Fix Cost: $15
   - Fix Time: 30 minutes

2. **Food Temp Violations** (4 demerits, major)
   - Fine: $500+ (immediate shutdown)
   - Fix Cost: $25
   - Fix Time: Immediate

3. **No Handwashing Station Visible** (3 demerits, minor)
   - Fine: $200
   - Fix Cost: $50
   - Fix Time: 1 hour

4. **Expired Permits** (4 demerits, major)
   - Fine: $300 + renewal required
   - Fix Cost: $385-660
   - Fix Time: 2 weeks

5. **Incorrect Pricing Signage** (2 demerits, minor)
   - Fine: $150
   - Fix Cost: $75
   - Fix Time: 3-5 days

6. **Generator Too Close** (3 demerits, major)
   - Fine: $250 + must move immediately
   - Fix Cost: $30
   - Fix Time: 15 minutes

7. **No Fire Extinguisher** (4 demerits, major)
   - Fine: $300
   - Fix Cost: $75 + $40/year inspection
   - Fix Time: 1 hour

8. **Missing ServSafe Certification** (3 demerits, major)
   - Fine: $250
   - Fix Cost: $150-200
   - Fix Time: 8 hours + 1-2 weeks

9. **Improper Waste Disposal** (4 demerits, major)
   - Fine: $500 + must stop operating
   - Fix Cost: $300-500
   - Fix Time: 4 hours

10. **Inadequate Ventilation** (4 demerits, major)
    - Fine: $400 + must fix before operating
    - Fix Cost: $50 or $200-400 if repairs needed
    - Fix Time: 2 hours or 1 day

11. **No Sidewalk Vendor License** (3 demerits, major)
    - Fine: $200-500 first offense, $1,000+ repeat
    - Fix Cost: $150/year
    - Fix Time: 2 hours or 2 weeks online

12. **Unpermitted Vending Location** (4 demerits, major)
    - Fine: $1,000 + towing fees ($300-500)
    - Fix Cost: $0
    - Fix Time: 15 minutes (move location)

13. **11-Demerit Shutdown** (11 demerits, critical)
    - Fine: $500-2,000
    - Fix Cost: Varies ($500-2,000)
    - Fix Time: 1-3 weeks

---

## Demerit System

### How Demerits Work
- **Minor violations:** 1-3 demerits
- **Major violations:** 4-5 demerits
- **Critical threshold:** 11 demerits = IMMEDIATE SHUTDOWN

### Shutdown Risk Levels
- **Low (0-3 demerits):** Single minor violation
- **Medium (4-6 demerits):** One major or multiple minor violations
- **High (7-10 demerits):** Multiple major violations
- **Critical (11+ demerits):** SNHD emergency shutdown with red "CLOSED" sticker

---

## Integration Example (Frontend)

```typescript
import { supabase } from './lib/supabase';

async function scanFoodTruckViolations(photoUrls: string[]) {
  try {
    const photos = photoUrls.map((url, index) => ({
      url,
      type: index === 0 ? 'menu' : index === 1 ? 'interior' : 'exterior'
    }));

    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/food-truck-violation-scan`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          photos,
          truckInfo: {
            name: 'My Food Truck',
            location: 'Las Vegas, NV'
          }
        }),
      }
    );

    const result = await response.json();

    if (result.summary.isShutdownRisk) {
      alert(`⚠️ SHUTDOWN RISK: ${result.summary.totalDemerits} demerits detected!`);
    }

    return result;
  } catch (error) {
    console.error('Violation scan failed:', error);
    throw error;
  }
}
```

---

## AI Detection Accuracy

### Confidence Levels
- **High (0.8-1.0):** Very likely violation present
- **Medium (0.6-0.79):** Probable violation, manual verification recommended
- **Low (0.4-0.59):** Possible violation, inspect carefully

### What AI Looks For
The system analyzes photos for specific visual indicators:
- Menu boards for allergen warnings and pricing clarity
- Permits and certifications visible on walls
- Food storage conditions and temperatures
- Handwashing station visibility
- Fire extinguisher presence and inspection tags
- Generator placement relative to serving area
- Waste disposal systems
- Ventilation equipment condition

---

## Common Use Cases

### 1. Pre-Inspection Self-Audit
Truck owners can scan their photos before official SNHD inspection to identify and fix issues proactively.

### 2. Permit Application Preparation
Verify compliance before submitting permit applications or renewals.

### 3. Competitor Analysis
Food truck consultants can help clients understand competitive landscape and common violations to avoid.

### 4. Training Tool
Use violation reference to train staff on SNHD requirements and best practices.

### 5. Insurance Documentation
Maintain compliance records showing proactive violation prevention.

---

## Best Practices

### Photo Requirements
1. **Menu Photo:** Clearly show all menu items, prices, and any posted information
2. **Interior Photo:** Capture cooking area, storage, handwashing station, and posted certificates
3. **Exterior Photo:** Show truck exterior with permits, generator placement, and serving window

### Photo Quality
- Take photos in good lighting
- Ensure text is readable (permits, menu prices)
- Capture wide-angle views to show context
- Avoid blurry or low-resolution images
- Include close-ups of critical areas (permits, fire extinguisher gauge)

### When to Scan
- Before SNHD inspection
- After any changes to setup
- When relocating to new vending spot
- Before special events
- After equipment maintenance
- During permit renewal process

---

## Support

### Need Help?
- View complete violation reference in app
- Book demo: [Calendly link]
- Live chat support
- Email: support@on1on.live

### Reporting Issues
If the scanner misses a violation or reports false positives:
1. Note the violation number
2. Describe what you see in the photo
3. Contact support with details
4. AI model will be improved based on feedback

---

**Last Updated:** December 25, 2024
