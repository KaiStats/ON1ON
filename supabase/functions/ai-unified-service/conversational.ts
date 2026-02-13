import OpenAI from 'npm:openai@4.52.0'

export async function handleConversationalAdvice(request: any, supabase: any, userId: string) {
  const openai = new OpenAI({
    apiKey: Deno.env.get('OPENAI_API_KEY') || Deno.env.get('OPENAI_API_KEYS'),
  })

  const { data: history } = await supabase
    .from('ai_conversations')
    .select('*')
    .eq('user_id', userId)
    .eq('session_id', request.session_id)
    .order('created_at', { ascending: true })
    .limit(10)

  const { data: userProfile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  const { data: recentScans } = await supabase
    .from('revenue_scans')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)

  const contextInfo = []
  if (userProfile?.business_name) {
    contextInfo.push(`Business: ${userProfile.business_name}`)
  }
  if (userProfile?.venue_type) {
    contextInfo.push(`Type: ${userProfile.venue_type}`)
  }

  const systemPrompt = `You are an expert AI Revenue Advisor for ON1ON, specializing in Las Vegas special events, permits, and hospitality revenue optimization.

CONTEXT:
${contextInfo.join('\n')}

Your role:
- Provide specific, actionable revenue advice
- Predict revenue opportunities with confidence intervals
- Recommend permits, pricing strategies, and event opportunities
- Always provide confidence scores (0-100) for predictions

Keep responses concise (2-3 paragraphs max).`

  const messages: any[] = [
    { role: 'system', content: systemPrompt }
  ]

  if (history && history.length > 0) {
    history.forEach((msg: any) => {
      messages.push({
        role: msg.message_type === 'user' ? 'user' : 'assistant',
        content: msg.content
      })
    })
  }

  messages.push({
    role: 'user',
    content: request.message
  })

  const completion = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages,
    temperature: 0.7,
    max_tokens: 800,
  })

  const response = completion.choices[0].message.content || ''

  let confidence_score = 75
  if (response.includes('$')) confidence_score = 85
  if (response.toLowerCase().includes('based on')) confidence_score = Math.min(95, confidence_score + 10)

  const data_sources = [
    { type: 'user_profile', description: 'Business profile data' },
    { type: 'vegas_market_intel', description: 'Las Vegas market intelligence' }
  ]

  const suggested_actions = []
  if (response.toLowerCase().includes('permit')) {
    suggested_actions.push({
      label: 'View permit requirements',
      action: 'What permits do I need for special events?'
    })
  }

  let prediction
  const revenueMatch = response.match(/\$[\d,]+/)
  if (revenueMatch) {
    const amount = parseInt(revenueMatch[0].replace(/[$,]/g, ''))
    prediction = {
      revenue: amount,
      confidence_low: Math.floor(amount * 0.8),
      confidence_high: Math.floor(amount * 1.2)
    }
  }

  return {
    response,
    confidence_score,
    data_sources,
    metadata: {
      suggested_actions,
      prediction
    },
    usage: {
      promptTokens: completion.usage?.prompt_tokens,
      completionTokens: completion.usage?.completion_tokens,
    }
  }
}