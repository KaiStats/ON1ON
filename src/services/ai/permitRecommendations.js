import Anthropic from '@anthropic-ai/sdk';
import { AI_CONFIG } from '../../config/aiConfig';

const anthropic = new Anthropic({
  apiKey: AI_CONFIG.anthropic.apiKey,
  dangerouslyAllowBrowser: true
});

export async function enhanceRecommendations(predictionResult, userProfile) {

  try {
    console.log('[Permit AI] Enhancing recommendations...');

    const prompt = buildEnhancementPrompt(predictionResult, userProfile);

    const message = await anthropic.messages.create({
      model: AI_CONFIG.anthropic.model,
      max_tokens: 2000,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    const responseText = message.content[0].text;

    console.log('[Permit AI] Recommendations enhanced');

    return {
      success: true,
      enhancedText: responseText,
      model: 'claude-3-5-sonnet',
      tokensUsed: message.usage.input_tokens + message.usage.output_tokens
    };

  } catch (error) {
    console.error('[Permit AI] Error:', error);
    return {
      success: false,
      error: error.message,
      enhancedText: generateFallbackText(predictionResult)
    };
  }
}

function buildEnhancementPrompt(predictionResult, userProfile) {
  const { score, status, recommendations, feedback, approvalBoosters, boosterRecommendations } = predictionResult;
  const redFlags = recommendations.filter(r => r.isRedFlag);
  const availableBoosters = approvalBoosters?.filter(b => b.status === 'available') || [];
  const includedBoosters = approvalBoosters?.filter(b => b.status === 'included') || [];

  return `You are a Las Vegas food truck permit consultant. A truck operator just checked their permit approval odds.

THEIR SITUATION:
- Approval Score: ${score}%
- Status: ${status}
- Truck: ${userProfile.truckName || 'Food Truck'}

CRITICAL RED FLAGS (Automatic Rejection Risks):
${redFlags.length > 0 ? redFlags.map((r, i) => `
${i + 1}. ${r.issue}
   - Cost to fix: ${r.cost}
   - Timeframe: ${r.timeframe}
   - Impact: ${r.impact}
`).join('\n') : '- None identified'}

OTHER KEY ISSUES:
${recommendations.filter(r => !r.isRedFlag).slice(0, 3).map((r, i) => `
${i + 1}. ${r.issue} (${r.priority} priority)
   - Cost to fix: ${r.cost}
   - Timeframe: ${r.timeframe}
   - Impact: ${r.impact}
`).join('\n')}

POSITIVE FACTORS:
${feedback.filter(f => f.type === 'positive').map(f => `- ${f.message}`).join('\n') || '- None identified yet'}

APPROVAL BOOSTERS INCLUDED:
${includedBoosters.length > 0 ? includedBoosters.map(b => `- ${b.name} (${b.impact})`).join('\n') : '- None yet'}

AVAILABLE APPROVAL BOOSTERS (Easy wins to increase score):
${availableBoosters.length > 0 ? availableBoosters.map(b => `- ${b.name} (${b.impact})`).join('\n') : '- None available'}

Write a 2-paragraph personalized strategy (200-250 words):

Paragraph 1: If there are RED FLAGS, address them first with urgency (these cause automatic rejection). Then acknowledge their current score and what they're doing right, including any approval boosters they've already included. Frame issues as opportunities, not failures. Be encouraging but honest.

Paragraph 2: Provide a clear action plan. PRIORITIZE RED FLAGS FIRST (they must be fixed before applying). Then prioritize other critical items. If they're in decent shape (60%+), mention 1-2 approval boosters they can easily add to push their score higher. Give specific next steps and realistic timelines. End with confidence about their potential success.

Tone: Professional consultant who genuinely wants them to succeed. Specific and actionable, not generic advice. For red flags, be direct but supportive. For approval boosters, be encouraging and highlight how easy they are to add.

Format: Plain text, no markdown, no bullets.`;
}

function generateFallbackText(predictionResult) {
  const { score, status, recommendations } = predictionResult;

  if (score >= 80) {
    return `Your ${score}% approval score puts you in a strong position. You've taken care of the major requirements that trip up most applicants. The few remaining items are minor and can be addressed quickly. With your current setup, you should feel confident submitting applications for most Vegas events.

Focus on maintaining your current compliance status and consider the quick improvements we've identified. These small enhancements could push you into the 85%+ range, which opens doors to premium festivals and events. You're well-positioned to start applying within the next week.`;
  } else if (score >= 60) {
    return `Your ${score}% score indicates you're on the right track, but there are 2-3 critical items that need attention before applying. The good news: most of these can be resolved within 2-3 weeks without major investment. ${recommendations[0]?.issue} should be your immediate priority, as it has the biggest impact on your approval odds.

Create a focused action plan addressing the critical items first. Once those are handled, you'll be in the 75-80% range, which is competitive for most Vegas events. Budget ${recommendations.reduce((sum, r) => sum + (parseInt(r.cost.replace(/\D/g, '')) || 0), 0)} and 2-3 weeks to get fully ready. You're closer than you think.`;
  } else {
    return `Your ${score}% score suggests you're in the early stages of getting permit-ready, which is actually the perfect time to get things right. The critical issues we've identified are common for new operators, and addressing them now saves you from costly rejection fees later. Think of this as your roadmap, not a roadblock.

Start with ${recommendations[0]?.issue} and ${recommendations[1]?.issue} - these are your highest-impact items. Most operators can resolve these within 3-4 weeks. Once addressed, your score will jump to 70%+, putting you in a competitive position. Take it step by step, and you'll be event-ready sooner than you expect.`;
  }
}

export default enhanceRecommendations;
