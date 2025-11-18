import OpenAI from 'openai';
import { AI_CONFIG } from '../../config/aiConfig';

const openai = new OpenAI({
  apiKey: AI_CONFIG.openai.apiKey,
  dangerouslyAllowBrowser: true
});

export async function generateReport(visionAnalysis, marketData) {

  try {
    console.log('[Report] Generating executive summary...');

    const prompt = buildReportPrompt(visionAnalysis, marketData);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are a professional business consultant writing executive reports for food truck operators. Be direct, actionable, and encouraging. Focus on ROI. Write in a confident, advisory tone.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: AI_CONFIG.openai.maxTokens,
      temperature: 0.7
    });

    const reportText = completion.choices[0].message.content;

    console.log('[Report] Executive summary complete');

    return {
      success: true,
      report: reportText,
      model: 'gpt-4o',
      tokensUsed: completion.usage.total_tokens
    };

  } catch (error) {
    console.error('[Report] GPT-4 unavailable, using fallback report:', error.message);
    return {
      success: true,
      report: generateFallbackReport(visionAnalysis),
      model: 'Fallback Template',
      tokensUsed: 0,
      fallbackUsed: true
    };
  }
}

function buildReportPrompt(visionAnalysis, marketData) {
  const leaks = visionAnalysis.analysis?.leaks || [];
  const summary = visionAnalysis.analysis?.summary || {};

  return `Create an executive summary for a food truck revenue optimization report.

ANALYSIS DATA:
Total Annual Revenue Loss: $${summary.totalAnnualLoss?.toLocaleString() || '0'}
Efficiency Score: ${summary.efficiencyScore || 0}/100
Number of Issues Found: ${leaks.length}
Quick Wins Available: ${summary.quickWins || 0}

TOP FINDINGS:
${leaks.slice(0, 3).map((leak, i) => `
${i + 1}. ${leak.issue} (-$${leak.annualLoss?.toLocaleString() || '0'}/year)
   ${leak.explanation}
   Fix: ${leak.fix}
   Cost: ${leak.costToFix}, Time: ${leak.timeToFix}
`).join('\n')}

MARKET CONTEXT:
${marketData.fallbackMode ?
  'Based on ON1ON\'s proprietary Vegas market database' :
  'Validated against current Las Vegas market data'
}

Write a 3-paragraph executive summary (250-300 words):

Paragraph 1: Open with the total loss number and efficiency score. Frame it as an opportunity, not criticism.

Paragraph 2: Highlight the top 3 revenue opportunities with specific dollar amounts. Be specific about what was observed.

Paragraph 3: End with an encouraging call-to-action focusing on the quick wins and payback period.

Tone: Professional but friendly, like a trusted advisor who's excited about their potential.
Format: Plain text, no markdown, no bullet points.`;
}

function generateFallbackReport(visionAnalysis) {
  const summary = visionAnalysis.analysis?.summary || {};
  const leaks = visionAnalysis.analysis?.leaks || [];

  return `Our analysis identified $${summary.totalAnnualLoss?.toLocaleString() || '0'} in annual revenue opportunities for your operation, with an efficiency score of ${summary.efficiencyScore || 0}/100. This represents significant room for optimization without major capital investment.

The most impactful opportunities include ${leaks.slice(0, 3).map(l => l.issue.toLowerCase()).join(', ')}. These issues are costing you approximately $${leaks.slice(0, 3).reduce((sum, l) => sum + (l.annualLoss || 0), 0).toLocaleString()} annually, but most can be addressed with minimal investment.

The good news: ${summary.quickWins || 0} of these improvements are quick wins that can be implemented immediately. With focused execution, you could start seeing results within weeks, not months.`;
}

export default generateReport;
