// AI API configuration - all keys now handled server-side via Edge Functions
// This file is kept for backward compatibility but keys should not be used client-side

export const AI_CONFIG = {
  anthropic: {
    // API keys moved to server-side Edge Functions for security
    model: 'claude-3-5-sonnet-20241022',
    maxTokens: 4096
  },

  openai: {
    // API keys moved to server-side Edge Functions for security
    model: 'gpt-4o',
    maxTokens: 4096
  },

  braveSearch: {
    // API keys moved to server-side Edge Functions for security
    baseUrl: 'https://api.search.brave.com/res/v1/web/search'
  },

  tavily: {
    // API keys moved to server-side Edge Functions for security
    baseUrl: 'https://api.tavily.com'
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
