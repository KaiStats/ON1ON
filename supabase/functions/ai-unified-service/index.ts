import { createClient } from 'npm:@supabase/supabase-js@2'
import Anthropic from 'npm:@anthropic-ai/sdk@0.24.3'
import OpenAI from 'npm:openai@4.52.0'
import { getCorsHeaders } from '../_shared/cors.ts'
import { handleConversationalAdvice } from './conversational.ts'

interface VisionAnalysisRequest {
  service: 'vision-analysis'
  images: { url: string; type: 'menu' | 'interior' | 'exterior' }[]
  businessContext?: string
}

interface MarketResearchRequest {
  service: 'market-research'
  query: string
  location?: string
  engine: 'brave' | 'tavily'
}

interface ReportGenerationRequest {
  service: 'generate-report'
  analysisData: any
  reportType: 'revenue-audit' | 'permit-prediction'
}

type AIServiceRequest = VisionAnalysisRequest | MarketResearchRequest | ReportGenerationRequest

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  try {
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      })
    }

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Missing authorization header')
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      throw new Error('Unauthorized')
    }

    const requestBody: any = await req.json()

    let result: any

    // Check if this is a conversational advice request
    if (requestBody.action === 'conversational_advice') {
      result = await handleConversationalAdvice(requestBody, supabase, user.id)
    } else {
      // Route to appropriate service
      switch (requestBody.service) {
        case 'vision-analysis':
          result = await handleVisionAnalysis(requestBody)
          break
        case 'market-research':
          result = await handleMarketResearch(requestBody)
          break
        case 'generate-report':
          result = await handleReportGeneration(requestBody)
          break
        default:
          throw new Error('Invalid service type')
      }
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    console.error('AI Service Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})

async function handleVisionAnalysis(request: VisionAnalysisRequest) {
  const anthropic = new Anthropic({
    apiKey: Deno.env.get('ANTHROPIC_API_KEY') || Deno.env.get('ANTHROPIC_API_KEYS'),
  })

  const imageContents = await Promise.all(
    request.images.map(async (img) => {
      const response = await fetch(img.url)
      const blob = await response.blob()
      const buffer = await blob.arrayBuffer()
      const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)))
      
      return {
        type: 'image' as const,
        source: {
          type: 'base64' as const,
          media_type: 'image/jpeg' as const,
          data: base64,
        },
      }
    })
  )

  const prompt = `Analyze these photos and provide revenue optimization insights in JSON format.`

  const message = await anthropic.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 2000,
    messages: [{
      role: 'user',
      content: [...imageContents, { type: 'text', text: prompt }],
    }],
  })

  const textContent = message.content.find((c: any) => c.type === 'text')
  if (!textContent) throw new Error('No text response from Claude')

  return {
    analysis: textContent.text,
    usage: {
      inputTokens: message.usage.input_tokens,
      outputTokens: message.usage.output_tokens,
    },
  }
}

async function handleMarketResearch(request: MarketResearchRequest) {
  if (request.engine === 'brave') {
    return await searchBrave(request.query, request.location)
  } else {
    return await searchTavily(request.query, request.location)
  }
}

async function searchBrave(query: string, location?: string) {
  const apiKey = Deno.env.get('BRAVE_SEARCH_API_KEY') || Deno.env.get('BRAVE_API_KEY')
  const searchQuery = location ? `${query} ${location}` : query

  const response = await fetch(
    `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(searchQuery)}&count=5`,
    {
      headers: {
        'Accept': 'application/json',
        'X-Subscription-Token': apiKey!,
      },
    }
  )

  if (!response.ok) {
    throw new Error(`Brave search failed: ${response.statusText}`)
  }

  const data = await response.json()
  return {
    results: data.web?.results?.slice(0, 5).map((r: any) => ({
      title: r.title,
      url: r.url,
      description: r.description,
    })) || [],
    query: searchQuery,
    engine: 'brave',
  }
}

async function searchTavily(query: string, location?: string) {
  const apiKey = Deno.env.get('TAVILY_API_KEY')
  const searchQuery = location ? `${query} ${location}` : query

  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      api_key: apiKey,
      query: searchQuery,
      search_depth: 'basic',
      max_results: 5,
    }),
  })

  if (!response.ok) {
    throw new Error(`Tavily search failed: ${response.statusText}`)
  }

  const data = await response.json()
  return {
    results: data.results?.map((r: any) => ({
      title: r.title,
      url: r.url,
      description: r.content,
    })) || [],
    query: searchQuery,
    engine: 'tavily',
  }
}

async function handleReportGeneration(request: ReportGenerationRequest) {
  const openai = new OpenAI({
    apiKey: Deno.env.get('OPENAI_API_KEY') || Deno.env.get('OPENAI_API_KEYS'),
  })

  const systemPrompt = request.reportType === 'revenue-audit'
    ? 'You are a food truck business consultant.'
    : 'You are a permit compliance expert.'

  const completion = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: JSON.stringify(request.analysisData) },
    ],
    temperature: 0.7,
    max_tokens: 1500,
  })

  return {
    report: completion.choices[0].message.content,
    usage: {
      promptTokens: completion.usage?.prompt_tokens,
      completionTokens: completion.usage?.completion_tokens,
      totalTokens: completion.usage?.total_tokens,
    },
  }
}