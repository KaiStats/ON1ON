export const AI_CONFIG = {
  anthropic: {
    apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
    model: 'claude-3-5-sonnet-20241022',
    maxTokens: 4096
  },

  openai: {
    apiKey: import.meta.env.VITE_OPENAI_API_KEY,
    model: 'gpt-4o',
    maxTokens: 4096
  },

  braveSearch: {
    apiKey: import.meta.env.VITE_BRAVE_SEARCH_API_KEY,
    baseUrl: 'https://api.search.brave.com/res/v1/web/search'
  },

  tavily: {
    apiKey: import.meta.env.VITE_TAVILY_API_KEY,
    baseUrl: 'https://api.tavily.com'
  }
};

export function validateApiKeys() {
  const missing = [];

  if (!AI_CONFIG.anthropic.apiKey || AI_CONFIG.anthropic.apiKey === 'undefined') {
    missing.push('VITE_ANTHROPIC_API_KEY');
  }
  if (!AI_CONFIG.openai.apiKey || AI_CONFIG.openai.apiKey === 'undefined') {
    missing.push('VITE_OPENAI_API_KEY');
  }
  if (!AI_CONFIG.braveSearch.apiKey || AI_CONFIG.braveSearch.apiKey === 'undefined') {
    missing.push('VITE_BRAVE_SEARCH_API_KEY');
  }
  if (!AI_CONFIG.tavily.apiKey || AI_CONFIG.tavily.apiKey === 'undefined') {
    missing.push('VITE_TAVILY_API_KEY');
  }

  if (missing.length > 0) {
    console.error('❌ Missing API keys:', missing);
    console.error('Please add these keys to your .env file');
    return false;
  }

  console.log('✅ All API keys loaded successfully');
  return true;
}

export function getApiKeyStatus() {
  return {
    anthropic: !!(AI_CONFIG.anthropic.apiKey && AI_CONFIG.anthropic.apiKey !== 'undefined'),
    openai: !!(AI_CONFIG.openai.apiKey && AI_CONFIG.openai.apiKey !== 'undefined'),
    braveSearch: !!(AI_CONFIG.braveSearch.apiKey && AI_CONFIG.braveSearch.apiKey !== 'undefined'),
    tavily: !!(AI_CONFIG.tavily.apiKey && AI_CONFIG.tavily.apiKey !== 'undefined'),
  };
}

export default AI_CONFIG;
