// AI API configuration - all keys now handled server-side via Edge Functions
// This file is kept for backward compatibility but keys should not be used client-side

export const AI_CONFIG = {
  anthropic: {
    // Claude AI for vision analysis & revenue insights
    // API key stored in Supabase Edge Functions (ANTHROPIC_API_KEY)
    model: 'claude-3-5-sonnet-20241022',
    maxTokens: 4096,
    purpose: 'Vision analysis, menu pricing optimization'
  },

  openai: {
    // GPT-4 for report generation & conversational AI advice
    // API key stored in Supabase Edge Functions (OPENAI_API_KEY)
    model: 'gpt-4o',
    maxTokens: 4096,
    purpose: 'Report generation, AI advisor'
  },

  braveSearch: {
    // Real-time market intelligence & web search
    // API key stored in Supabase Edge Functions (BRAVE_SEARCH_API_KEY)
    baseUrl: 'https://api.search.brave.com/res/v1/web/search',
    purpose: 'Event discovery, competitor analysis, market data'
  },

  tavily: {
    // AI-powered research & competitive intelligence
    // API key stored in Supabase Edge Functions (TAVILY_API_KEY)
    baseUrl: 'https://api.tavily.com',
    purpose: 'Deep research, data enrichment, competitive intelligence'
  }
};

export function validateApiKeys() {
  console.warn('⚠️ API key validation deprecated - all AI operations now use Edge Functions');
  return true;
}

export function getApiKeyStatus() {
  console.warn('⚠️ API key status check deprecated - all AI operations now use Edge Functions');
  return {
    anthropic: true,
    openai: true,
    braveSearch: true,
    tavily: true,
  };
}

export default AI_CONFIG;
