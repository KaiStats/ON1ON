import OpenAI from 'openai';

const apiKey = import.meta.env.VITE_OPENAI_API_KEY || '';

if (!apiKey) {
  console.error('Missing OpenAI API key. GPT-4 Vision features will not work.');
}

export const openai = new OpenAI({
  apiKey,
  dangerouslyAllowBrowser: true,
});

export interface PhotoAnalysisInput {
  menuPhotoUrl: string;
  interiorPhotoUrl: string;
  exteriorPhotoUrl: string;
  businessContext?: {
    name?: string;
    location?: string;
    businessType?: string;
  };
}

export interface MenuItem {
  name: string;
  price: number;
  category: string;
  description?: string;
}

export interface RevenueOpportunity {
  issue: string;
  currentState: string;
  recommendation: string;
  estimatedAnnualImpact: number;
  priority: 'high' | 'medium' | 'low';
  implementationDifficulty: 'easy' | 'medium' | 'hard';
  category: 'pricing' | 'menu' | 'operations' | 'marketing' | 'efficiency';
}

export interface PhotoAnalysisResult {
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

export async function analyzePhotos(
  input: PhotoAnalysisInput
): Promise<PhotoAnalysisResult> {
  try {
    const { menuPhotoUrl, interiorPhotoUrl, exteriorPhotoUrl, businessContext } = input;

    const businessInfo = businessContext
      ? `Business: ${businessContext.name || 'Food Truck'} in ${businessContext.location || 'Las Vegas, NV'}`
      : 'Food truck business';

    const systemPrompt = `You are an expert food truck business consultant analyzing photos to identify revenue optimization opportunities.

Analyze the provided photos and return a JSON response with:
1. Menu items with prices (from menu photo)
2. Detailed observations for each photo
3. Revenue opportunities with specific, actionable recommendations
4. An efficiency score (0-100)
5. A brief executive summary
6. Your confidence level in the analysis (0-1)

Focus on:
- Pricing strategies and comparison to market rates
- Menu optimization (item mix, descriptions, pricing)
- Operational efficiency improvements
- Customer experience enhancements
- Marketing and presentation opportunities
- Equipment utilization
- Space optimization

Be specific, quantify impacts when possible, and prioritize high-impact, easy-to-implement changes.`;

    const userPrompt = `${businessInfo}

Analyze these 3 photos and identify revenue optimization opportunities:

1. MENU PHOTO: Extract all menu items with prices. Analyze pricing strategy, menu design, and item selection.

2. INTERIOR/KITCHEN PHOTO: Assess equipment, workflow efficiency, storage, and operational setup.

3. EXTERIOR PHOTO: Evaluate branding, customer area, presentation, and overall appeal.

Return your analysis as valid JSON matching this structure:
{
  "menuItems": [{"name": "string", "price": number, "category": "string", "description": "string"}],
  "observations": {
    "menu": ["observation 1", "observation 2"],
    "interior": ["observation 1", "observation 2"],
    "exterior": ["observation 1", "observation 2"]
  },
  "revenueOpportunities": [{
    "issue": "string",
    "currentState": "string",
    "recommendation": "string",
    "estimatedAnnualImpact": number,
    "priority": "high|medium|low",
    "implementationDifficulty": "easy|medium|hard",
    "category": "pricing|menu|operations|marketing|efficiency"
  }],
  "efficiencyScore": number (0-100),
  "summary": "string",
  "confidence": number (0-1)
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: userPrompt },
            {
              type: 'image_url',
              image_url: {
                url: menuPhotoUrl,
                detail: 'high',
              },
            },
            {
              type: 'image_url',
              image_url: {
                url: interiorPhotoUrl,
                detail: 'high',
              },
            },
            {
              type: 'image_url',
              image_url: {
                url: exteriorPhotoUrl,
                detail: 'high',
              },
            },
          ],
        },
      ],
      max_tokens: 4000,
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from GPT-4 Vision');
    }

    const result: PhotoAnalysisResult = JSON.parse(content);

    if (!result.menuItems || !result.observations || !result.revenueOpportunities) {
      throw new Error('Invalid response structure from GPT-4 Vision');
    }

    return result;
  } catch (error) {
    console.error('Error analyzing photos with GPT-4 Vision:', error);
    throw error;
  }
}

export async function generateExecutiveReport(
  analysisData: PhotoAnalysisResult,
  additionalContext?: string
): Promise<string> {
  try {
    const prompt = `Based on this revenue analysis data, generate a comprehensive executive summary report for a food truck owner.

Analysis Data:
${JSON.stringify(analysisData, null, 2)}

${additionalContext ? `Additional Context:\n${additionalContext}` : ''}

Write a professional, actionable report that:
1. Highlights the most critical revenue opportunities
2. Provides specific, implementable recommendations
3. Quantifies potential financial impact
4. Prioritizes quick wins vs. long-term improvements
5. Uses clear, non-technical language
6. Is encouraging and actionable

Format the report in clear sections with bullet points where appropriate.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are an expert food truck business consultant creating executive reports.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 2000,
      temperature: 0.7,
    });

    const report = response.choices[0]?.message?.content;
    if (!report) {
      throw new Error('No report generated');
    }

    return report;
  } catch (error) {
    console.error('Error generating executive report:', error);
    throw error;
  }
}
