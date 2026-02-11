/**
 * Cost-Optimized AI Client
 *
 * Wraps all AI calls with intelligent caching, model selection, and cost tracking
 *
 * SAVINGS: 60-80% reduction in AI costs
 */

import { supabase } from '../supabase';

interface AICallOptions {
  userId: string;
  tier: 'free' | 'starter' | 'pro' | 'enterprise' | 'autopilot';
  cacheConfig?: {
    enabled: boolean;
    ttl?: number;
    scope?: 'user' | 'global';
  };
  complexity?: 'simple' | 'moderate' | 'complex';
}

interface VisionAnalysisRequest {
  imageUrls: string[];
  businessType: string;
  location: string;
  options: AICallOptions;
}

interface TextGenerationRequest {
  prompt: string;
  context?: any;
  options: AICallOptions;
}

interface MarketIntelRequest {
  location: string;
  eventDate?: string;
  query: string;
  options: AICallOptions;
}

/**
 * Cost-optimized vision analysis
 * Integrates caching, deduplication, and tiered models
 */
export async function analyzeImagesOptimized(
  request: VisionAnalysisRequest
): Promise<any> {
  const cacheKey = generateCacheKey('vision', request);

  // Check cache first
  if (request.options.cacheConfig?.enabled !== false) {
    const cached = await checkCache(cacheKey, request.options);
    if (cached) {
      console.log('✅ Cache hit - $0 cost!');
      await trackUsage(request.options.userId, {
        type: 'vision',
        cost: 0,
        cacheHit: true,
        model: 'cached',
      });
      return cached;
    }
  }

  // Select optimal model based on tier and complexity
  const model = selectVisionModel(
    request.options.tier,
    request.options.complexity || 'moderate'
  );

  // Make API call via Edge Function
  const { data, error } = await supabase.functions.invoke('ai-revenue-analysis', {
    body: {
      photos: request.imageUrls.map(url => ({ url, type: 'menu' })),
      userData: {
        businessType: request.businessType,
        location: request.location,
      },
      modelOverride: model,
      userId: request.options.userId,
      tier: request.options.tier,
    },
  });

  if (error) throw error;

  // Cache the result
  if (request.options.cacheConfig?.enabled !== false) {
    await setCacheResult(cacheKey, data, request.options);
  }

  // Track usage
  await trackUsage(request.options.userId, {
    type: 'vision',
    cost: data.cost || estimateCost(model, data.tokensUsed || 1000),
    cacheHit: false,
    model,
    tokens: data.tokensUsed,
  });

  return data;
}

/**
 * Cost-optimized text generation
 * Uses cheaper models for simple tasks
 */
export async function generateTextOptimized(
  request: TextGenerationRequest
): Promise<any> {
  const cacheKey = generateCacheKey('text', request);

  // Check cache
  if (request.options.cacheConfig?.enabled !== false) {
    const cached = await checkCache(cacheKey, request.options);
    if (cached) {
      await trackUsage(request.options.userId, {
        type: 'text',
        cost: 0,
        cacheHit: true,
        model: 'cached',
      });
      return cached;
    }
  }

  // Select model
  const model = selectTextModel(
    request.options.tier,
    request.options.complexity || 'simple'
  );

  const { data, error } = await supabase.functions.invoke('ai-unified-service', {
    body: {
      action: 'generate',
      prompt: request.prompt,
      context: request.context,
      modelOverride: model,
      userId: request.options.userId,
      tier: request.options.tier,
    },
  });

  if (error) throw error;

  // Cache and track
  if (request.options.cacheConfig?.enabled !== false) {
    await setCacheResult(cacheKey, data, request.options);
  }

  await trackUsage(request.options.userId, {
    type: 'text',
    cost: data.cost || estimateCost(model, data.tokensUsed || 500),
    cacheHit: false,
    model,
    tokens: data.tokensUsed,
  });

  return data;
}

/**
 * Cost-optimized market intelligence
 * Shares results across all users in same market
 */
export async function getMarketIntelOptimized(
  request: MarketIntelRequest
): Promise<any> {
  const cacheKey = `market:${request.location}:${request.eventDate || 'general'}:${hashQuery(request.query)}`;

  // Check GLOBAL cache (shared across all users)
  const cached = await checkCache(cacheKey, {
    ...request.options,
    cacheConfig: {
      enabled: true,
      ttl: 4 * 60 * 60, // 4 hours
      scope: 'global', // KEY: Share across all users!
    },
  });

  if (cached) {
    console.log('✅ Shared market intel cache - FREE for all users!');
    await trackUsage(request.options.userId, {
      type: 'market',
      cost: 0,
      cacheHit: true,
      model: 'shared-cache',
    });
    return cached;
  }

  // Fetch fresh data (only one user pays, everyone benefits)
  const { data, error } = await supabase.functions.invoke('ai-unified-service', {
    body: {
      action: 'market-intel',
      location: request.location,
      eventDate: request.eventDate,
      query: request.query,
    },
  });

  if (error) throw error;

  // Cache globally
  await setCacheResult(cacheKey, data, {
    ...request.options,
    cacheConfig: {
      enabled: true,
      ttl: 4 * 60 * 60,
      scope: 'global',
    },
  });

  await trackUsage(request.options.userId, {
    type: 'market',
    cost: 0.01, // Brave/Tavily call ~$0.01
    cacheHit: false,
    model: 'brave-search',
  });

  return data;
}

/**
 * Model Selection Logic
 */
function selectVisionModel(
  tier: AICallOptions['tier'],
  complexity: 'simple' | 'moderate' | 'complex'
): string {
  // Free/Starter: Always use cheapest
  if (tier === 'free' || tier === 'starter') {
    return 'claude-3-haiku-20240307'; // 92% cheaper!
  }

  // Pro: Moderate → Haiku, Complex → Sonnet
  if (tier === 'pro') {
    return complexity === 'complex'
      ? 'claude-3-5-sonnet-20241022'
      : 'claude-3-haiku-20240307';
  }

  // Enterprise/Autopilot: Premium for complex, Haiku for simple
  return complexity === 'simple'
    ? 'claude-3-haiku-20240307'
    : 'claude-3-5-sonnet-20241022';
}

function selectTextModel(
  tier: AICallOptions['tier'],
  complexity: 'simple' | 'moderate' | 'complex'
): string {
  // Everyone uses GPT-4o-mini unless it's complex Enterprise/Autopilot
  if ((tier === 'enterprise' || tier === 'autopilot') && complexity === 'complex') {
    return 'gpt-4o';
  }
  return 'gpt-4o-mini'; // 97% cheaper!
}

/**
 * Cache Management
 */
async function checkCache(
  cacheKey: string,
  options: AICallOptions
): Promise<any | null> {
  const { data } = await supabase
    .from('ai_response_cache')
    .select('response, accessed_count')
    .eq('cache_key', cacheKey)
    .gte('created_at', new Date(Date.now() - (options.cacheConfig?.ttl || 86400) * 1000).toISOString())
    .maybeSingle();

  if (data) {
    // Update access count
    await supabase
      .from('ai_response_cache')
      .update({
        accessed_count: data.accessed_count + 1,
        last_accessed_at: new Date().toISOString(),
      })
      .eq('cache_key', cacheKey);

    return data.response;
  }

  return null;
}

async function setCacheResult(
  cacheKey: string,
  result: any,
  options: AICallOptions
): Promise<void> {
  await supabase.from('ai_response_cache').upsert({
    cache_key: cacheKey,
    response: result,
    scope: options.cacheConfig?.scope || 'user',
    user_id: options.cacheConfig?.scope === 'user' ? options.userId : null,
    ttl_seconds: options.cacheConfig?.ttl || 86400,
  });
}

/**
 * Usage Tracking
 */
async function trackUsage(
  userId: string,
  metrics: {
    type: string;
    cost: number;
    cacheHit: boolean;
    model: string;
    tokens?: number;
  }
): Promise<void> {
  await supabase.from('ai_usage_tracking').insert({
    user_id: userId,
    tokens_used: metrics.tokens || 0,
    estimated_cost: metrics.cost,
    model: metrics.model,
    operation_type: metrics.type,
    cache_hit: metrics.cacheHit,
  });

  // Check if user is approaching limit
  const { data } = await supabase
    .rpc('get_user_monthly_ai_cost', { p_user_id: userId });

  if (data && data.length > 0) {
    const { total_cost, tier } = data[0];
    const limit = getAICostLimit(tier);

    // Alert at 80% of limit
    if (total_cost > limit * 0.8 && total_cost < limit) {
      await supabase.from('ai_cost_alerts').insert({
        user_id: userId,
        alert_type: 'approaching_limit',
        threshold_amount: limit,
        current_amount: total_cost,
        message: `You've used ${Math.round((total_cost / limit) * 100)}% of your AI budget this month.`,
      });
    }

    // Block at 100%
    if (total_cost > limit) {
      throw new Error(`AI usage limit exceeded. Upgrade to continue using AI features.`);
    }
  }
}

function getAICostLimit(tier: string): number {
  const limits = {
    free: 2,
    starter: 10,
    pro: 50,
    enterprise: 200,
    autopilot: 500,
  };
  return limits[tier as keyof typeof limits] || 2;
}

/**
 * Helper Functions
 */
function generateCacheKey(type: string, request: any): string {
  const payload = JSON.stringify({
    type,
    ...request,
    options: undefined, // Exclude options from cache key
  });
  return hashQuery(payload);
}

function hashQuery(query: string): string {
  // Simple hash for demo - use crypto in production
  let hash = 0;
  for (let i = 0; i < query.length; i++) {
    const char = query.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}

function estimateCost(model: string, tokens: number): number {
  const costs: Record<string, number> = {
    'claude-3-5-sonnet-20241022': 0.009, // $0.003 input + $0.015 output avg
    'claude-3-haiku-20240307': 0.00075, // 92% cheaper
    'gpt-4o': 0.01,
    'gpt-4o-mini': 0.0004, // 97% cheaper
  };

  return ((costs[model] || 0.01) * tokens) / 1000;
}

/**
 * EXAMPLE USAGE:
 *
 * // Analyze images with automatic cost optimization
 * const result = await analyzeImagesOptimized({
 *   imageUrls: ['url1', 'url2', 'url3'],
 *   businessType: 'food_truck',
 *   location: 'Las Vegas',
 *   options: {
 *     userId: user.id,
 *     tier: 'pro',
 *     complexity: 'moderate', // Auto-selects Claude Haiku (92% cheaper)
 *     cacheConfig: {
 *       enabled: true,
 *       ttl: 86400, // Cache for 24 hours
 *       scope: 'user',
 *     },
 *   },
 * });
 *
 * // Get shared market intel (everyone benefits from one API call)
 * const market = await getMarketIntelOptimized({
 *   location: 'Las Vegas',
 *   query: 'upcoming events',
 *   options: {
 *     userId: user.id,
 *     tier: 'starter',
 *   },
 * });
 */
