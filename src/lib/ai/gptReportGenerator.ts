import OpenAI from 'openai';
import { VisionAnalysis, MarketData, FinancialModel, AIReport } from './types';

export class GPTReportGenerator {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });
  }

  async generateReport(
    visionAnalysis: VisionAnalysis,
    marketData: MarketData,
    financialModel: FinancialModel
  ): Promise<AIReport> {
    const prompt = this.buildPrompt(visionAnalysis, marketData, financialModel);

    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are an expert business consultant specializing in food service revenue optimization. Generate professional, actionable reports based on data analysis. Be specific with numbers and recommendations.`,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });

      const content = response.choices[0]?.message?.content || '';
      return this.parseReportResponse(content, financialModel);
    } catch (error) {
      console.error('GPT-4 API error:', error);
      return this.generateFallbackReport(financialModel);
    }
  }

  private buildPrompt(
    visionAnalysis: VisionAnalysis,
    marketData: MarketData,
    financialModel: FinancialModel
  ): string {
    return `Generate a comprehensive revenue audit report based on this data:

INVENTORY ANALYSIS:
- ${visionAnalysis.itemsDetected.length} items detected
- Total estimated value: $${visionAnalysis.itemsDetected.reduce((sum, item) => sum + item.estimatedValue, 0).toLocaleString()}
- Photo quality: ${visionAnalysis.metadata.photoQuality}

MARKET DATA:
- Food truck avg rate: $${marketData.averageRates.foodTrucks}
- Event vendor avg rate: $${marketData.averageRates.eventVendors}
- Catering avg rate: $${marketData.averageRates.cateringServices}
- Market trends: ${marketData.marketTrends.join(', ')}

FINANCIAL ANALYSIS:
- Current monthly revenue: $${financialModel.currentRevenue.toLocaleString()}
- Potential monthly revenue: $${financialModel.potentialRevenue.toLocaleString()}
- Revenue leak: $${financialModel.revenueLeak.toLocaleString()} (${financialModel.leakPercentage.toFixed(1)}%)

TOP OPPORTUNITIES:
${financialModel.opportunities.map((opp, i) => `${i + 1}. ${opp.category}: $${opp.gap.toLocaleString()} gap - ${opp.recommendation}`).join('\n')}

Generate a JSON report with this structure:
{
  "executiveSummary": "2-3 sentence overview with key numbers",
  "detailedAnalysis": {
    "inventory": "Analysis of assets and utilization",
    "marketPosition": "How they compare to market rates",
    "opportunities": "Detailed breakdown of growth potential"
  },
  "actionItems": ["specific action 1", "specific action 2", "specific action 3"],
  "projections": {
    "threeMonth": estimated revenue in 3 months,
    "sixMonth": estimated revenue in 6 months,
    "oneYear": estimated revenue in 1 year
  }
}`;
  }

  private parseReportResponse(content: string, financialModel: FinancialModel): AIReport {
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found');
      }
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        executiveSummary: parsed.executiveSummary || '',
        detailedAnalysis: parsed.detailedAnalysis || {
          inventory: '',
          marketPosition: '',
          opportunities: '',
        },
        actionItems: parsed.actionItems || [],
        projections: parsed.projections || this.calculateProjections(financialModel),
      };
    } catch (error) {
      console.error('Failed to parse GPT response:', error);
      return this.generateFallbackReport(financialModel);
    }
  }

  private generateFallbackReport(financialModel: FinancialModel): AIReport {
    return {
      executiveSummary: `Analysis reveals ${financialModel.leakPercentage.toFixed(0)}% revenue leak ($${financialModel.revenueLeak.toLocaleString()}/month). Current revenue of $${financialModel.currentRevenue.toLocaleString()} could reach $${financialModel.potentialRevenue.toLocaleString()} with optimization.`,
      detailedAnalysis: {
        inventory: `Your equipment and inventory analysis shows strong asset base capable of supporting increased operations.`,
        marketPosition: `Market data indicates significant opportunity to capture premium pricing and increase booking frequency.`,
        opportunities: `Key growth areas: ${financialModel.opportunities.map(o => o.category).join(', ')}. Combined potential of $${financialModel.opportunities.reduce((sum, o) => sum + o.gap, 0).toLocaleString()}/month.`,
      },
      actionItems: financialModel.opportunities.map(opp => opp.recommendation),
      projections: this.calculateProjections(financialModel),
    };
  }

  private calculateProjections(financialModel: FinancialModel): {
    threeMonth: number;
    sixMonth: number;
    oneYear: number;
  } {
    const current = financialModel.currentRevenue;
    const potential = financialModel.potentialRevenue;
    const gap = potential - current;

    return {
      threeMonth: Math.round(current + gap * 0.2),
      sixMonth: Math.round(current + gap * 0.5),
      oneYear: Math.round(current + gap * 0.8),
    };
  }
}
