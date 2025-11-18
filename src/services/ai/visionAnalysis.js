import Anthropic from '@anthropic-ai/sdk';
import { AI_CONFIG } from '../../config/aiConfig';
import { VEGAS_MARKET_INTELLIGENCE, getMarketPrice } from '../../data/vegasMarketIntelligence';

const anthropic = new Anthropic({
  apiKey: AI_CONFIG.anthropic.apiKey,
  dangerouslyAllowBrowser: true
});

export async function analyzePhotos(menuPhotoUrl, interiorPhotoUrl, exteriorPhotoUrl) {

  try {
    console.log('[Vision] Starting photo analysis...');
    const marketContext = prepareMarketContext();

    const message = await anthropic.messages.create({
      model: AI_CONFIG.anthropic.model,
      max_tokens: AI_CONFIG.anthropic.maxTokens,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'url',
              url: menuPhotoUrl
            }
          },
          {
            type: 'image',
            source: {
              type: 'url',
              url: interiorPhotoUrl
            }
          },
          {
            type: 'image',
            source: {
              type: 'url',
              url: exteriorPhotoUrl
            }
          },
          {
            type: 'text',
            text: generateAnalysisPrompt(marketContext)
          }
        ]
      }]
    });

    const responseText = message.content[0].text;
    console.log('[Vision] Analysis complete');
    const analysis = parseAnalysisResponse(responseText);

    return {
      success: true,
      analysis,
      model: 'claude-3-5-sonnet',
      tokensUsed: message.usage.input_tokens + message.usage.output_tokens,
      confidence: calculateConfidence(analysis)
    };

  } catch (error) {
    console.error('[Vision] Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

function prepareMarketContext() {
  return {
    tacoPrice: getMarketPrice('tacos', 'standard'),
    burritoPrice: getMarketPrice('burritos', 'standard'),
    drinkPrice: getMarketPrice('drinks', 'soda'),
    avgDailyRevenue: VEGAS_MARKET_INTELLIGENCE.operations.revenueByEfficiency.average.dailyRevenue,
    serviceTimeTarget: VEGAS_MARKET_INTELLIGENCE.operations.serviceSpeed.average.secondsPerOrder
  };
}

export default analyzePhotos;

function generateAnalysisPrompt(marketContext) {
  return `You are an expert food truck consultant analyzing a Las Vegas food truck operation. Study these 3 photos carefully and identify specific revenue optimization opportunities.

VEGAS MARKET CONTEXT (current data):
- Standard taco price: $${marketContext.tacoPrice}
- Standard burrito price: $${marketContext.burritoPrice}
- Average daily revenue (Vegas trucks): $${marketContext.avgDailyRevenue}
- Target service time: ${marketContext.serviceTimeTarget} seconds per order

PHOTO 1 (MENU):
Analyze pricing, variety, and menu psychology:
- Are items priced below Vegas market rates?
- Missing upsell opportunities (combos, add-ons, premium options)?
- Menu too complex (slowing service)?
- Poor visual hierarchy?
- Lack of high-margin items?

PHOTO 2 (INTERIOR/KITCHEN):
Analyze operational efficiency:
- Equipment placement adding unnecessary steps?
- Underutilized or outdated equipment?
- Workflow bottlenecks visible?
- Safety/code issues that could cause shutdowns?
- Space optimization opportunities?

PHOTO 3 (EXTERIOR/SETUP):
Analyze customer experience and branding:
- Weak signage (customers can't find you)?
- Poor customer flow causing line issues?
- Missing revenue opportunities (merchandise, catering info)?
- Branding unclear or unprofessional?
- Location-specific issues?

CRITICAL RULES:
1. Be ULTRA-SPECIFIC - You MUST mention exact items you see in the photos:
   - Specific menu items by name (e.g., "Carne Asada Tacos", "California Burrito")
   - Visible prices with dollar amounts (e.g., "Tacos priced at $3.50")
   - Equipment brands/types (e.g., "Vulcan griddle", "True refrigerator")
   - Signage text word-for-word (e.g., "The sign says 'TACOS' but...")
   - NEVER give generic advice like "improve your menu" - always reference what you actually see
2. Calculate realistic dollar impacts (base on Vegas economics)
3. Find 5-7 leaks with EACH leak losing $800-$4,000 annually
4. Total annual loss must be between $5,000-$15,000 maximum
5. Every finding must have a clear, actionable fix
6. Explain WHY each issue costs money (show your reasoning)
7. If you can't see specific details, say "I cannot see [X] clearly in the photo" rather than making generic recommendations

Return ONLY valid JSON in this exact format:

{
  "observations": {
    "menu": {
      "itemsSeen": ["list specific items visible"],
      "pricesSeen": ["actual prices visible"],
      "concerns": ["specific issues"]
    },
    "interior": {
      "equipmentSeen": ["list equipment visible"],
      "layoutIssues": ["specific problems"],
      "positives": ["things done well"]
    },
    "exterior": {
      "brandingElements": ["what's visible"],
      "customerFlow": "description",
      "issues": ["specific problems"]
    }
  },

  "leaks": [
    {
      "category": "menu|operations|branding|layout",
      "issue": "Short issue name (5 words max)",
      "annualLoss": 1200,
      "explanation": "2-3 sentences explaining the problem with specific details from photos",
      "fix": "Specific actionable steps",
      "costToFix": "$50" or "Free",
      "timeToFix": "3 days",
      "difficulty": "easy|medium|hard",
      "priority": "high|medium|low",
      "confidence": "high|medium|low"
    }
  ],

  "summary": {
    "totalAnnualLoss": 8500,
    "efficiencyScore": 68,
    "quickWins": 2,
    "topPriorities": ["3 most important fixes"]
  }
}

REMEMBER: Total loss must be $5,000-$15,000. Each leak should be $800-$4,000. Be ULTRA-SPECIFIC about what you see in the photos.`;
}

function parseAnalysisResponse(responseText) {
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const analysis = JSON.parse(jsonMatch[0]);

    if (!analysis.leaks || !Array.isArray(analysis.leaks)) {
      throw new Error('Invalid analysis structure');
    }

    return analysis;
  } catch (error) {
    console.error('[Vision] Failed to parse analysis response:', error);
    return {
      observations: {
        menu: { itemsSeen: [], pricesSeen: [], concerns: ['Unable to parse response'] },
        interior: { equipmentSeen: [], layoutIssues: [] },
        exterior: { brandingElements: [], issues: [] }
      },
      leaks: [],
      summary: {
        totalAnnualLoss: 0,
        efficiencyScore: 0,
        quickWins: 0,
        topPriorities: []
      },
      parseError: true
    };
  }
}

function calculateConfidence(analysis) {
  if (analysis.parseError) return 30;

  let score = 100;

  if (!analysis.leaks || analysis.leaks.length < 4) score -= 20;
  if (analysis.leaks && analysis.leaks.length > 8) score -= 10;
  if (!analysis.observations?.menu?.itemsSeen?.length) score -= 15;
  if (!analysis.observations?.interior?.equipmentSeen?.length) score -= 10;
  if (!analysis.summary?.totalAnnualLoss) score -= 10;

  return Math.max(0, Math.min(100, score));
}
