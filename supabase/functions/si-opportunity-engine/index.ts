import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

/**
 * S.I. Opportunity Prediction Engine
 *
 * This function analyzes collected monitoring data and uses AI to:
 * 1. Identify revenue opportunities
 * 2. Predict optimal locations and timing
 * 3. Calculate expected revenue
 * 4. Generate 48-hour advance alerts
 * 5. Pre-fill permit applications
 */

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { Supabase } = await import("npm:@supabase/supabase-js@2");
    const { OpenAI } = await import("npm:openai@4");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const openaiKey = Deno.env.get("OPENAI_API_KEY")!;

    const supabase = Supabase.createClient(supabaseUrl, supabaseServiceKey);
    const openai = new OpenAI({ apiKey: openaiKey });

    // Get recent monitoring data
    const { data: monitoringData, error: dataError } = await supabase
      .from("si_monitoring_data")
      .select("*, si_data_sources(*)")
      .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      .order("created_at", { ascending: false });

    if (dataError) {
      throw new Error(`Failed to fetch monitoring data: ${dataError.message}`);
    }

    // Get all active users with preferences
    const { data: users, error: usersError } = await supabase
      .from("user_preferences")
      .select("user_id, operating_zones, event_preferences, minimum_revenue_threshold");

    if (usersError) {
      throw new Error(`Failed to fetch users: ${usersError.message}`);
    }

    const opportunitiesCreated = [];
    const alertsCreated = [];

    // Process each user
    for (const userPref of users || []) {
      try {
        // Analyze data and generate opportunities using AI
        const opportunities = await generateOpportunitiesWithAI(
          openai,
          monitoringData || [],
          userPref
        );

        // Insert opportunities
        for (const opp of opportunities) {
          const { data: opportunity, error: oppError } = await supabase
            .from("si_opportunities")
            .insert({
              user_id: userPref.user_id,
              ...opp,
            })
            .select()
            .single();

          if (!oppError && opportunity) {
            opportunitiesCreated.push(opportunity);

            // Create 48-hour advance alert
            const alertDate = new Date(new Date(opp.event_date).getTime() - 48 * 60 * 60 * 1000);

            if (alertDate > new Date()) {
              const { data: alert, error: alertError } = await supabase
                .from("si_alerts")
                .insert({
                  user_id: userPref.user_id,
                  alert_type: "opportunity",
                  severity: opp.priority === "high" ? "critical" : "warning",
                  title: `${opp.title} - 48hrs Notice`,
                  message: `${opp.description}\n\nExpected Revenue: $${opp.predicted_revenue}\nLocation: ${opp.location}`,
                  action_required: "Review opportunity and prepare permits",
                  action_url: `/opportunities/${opportunity.id}`,
                  trigger_date: opp.event_date,
                  alert_date: alertDate.toISOString(),
                  metadata: {
                    opportunity_id: opportunity.id,
                    requirements: opp.requirements,
                  },
                })
                .select()
                .single();

              if (!alertError && alert) {
                alertsCreated.push(alert);
              }
            }
          }
        }
      } catch (error) {
        console.error(`Error processing user ${userPref.user_id}:`, error);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Opportunity analysis completed",
        opportunities_created: opportunitiesCreated.length,
        alerts_created: alertsCreated.length,
        timestamp: new Date().toISOString(),
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error: any) {
    console.error("Opportunity engine error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});

/**
 * Generate opportunities using OpenAI GPT-4
 */
async function generateOpportunitiesWithAI(
  openai: any,
  monitoringData: any[],
  userPrefs: any
) {
  // Prepare context for AI
  const context = {
    events: monitoringData.filter((d) => d.data_type === "event").map((d) => d.raw_data),
    permits: monitoringData.filter((d) => d.data_type === "permit").map((d) => d.raw_data),
    weather: monitoringData.filter((d) => d.data_type === "weather").map((d) => d.raw_data),
    conventions: monitoringData.filter((d) => d.data_type === "convention").map((d) => d.raw_data),
    sports: monitoringData.filter((d) => d.data_type === "sports").map((d) => d.raw_data),
    userPreferences: {
      operating_zones: userPrefs.operating_zones,
      event_preferences: userPrefs.event_preferences,
      minimum_revenue_threshold: userPrefs.minimum_revenue_threshold,
    },
  };

  const prompt = `You are a Synthetic Intelligence system for food truck revenue optimization in Las Vegas.

Analyze the following data and identify the TOP 3 revenue opportunities for this food truck operator:

AVAILABLE DATA:
${JSON.stringify(context, null, 2)}

For each opportunity, provide:
1. opportunity_type (event/location/pricing/permit)
2. title (brief, compelling)
3. description (detailed explanation)
4. location (specific address or area)
5. event_date (ISO timestamp)
6. predicted_revenue (estimated dollar amount)
7. confidence_score (0.0-1.0)
8. priority (high/medium/low)
9. requirements (object with permits_needed, pricing_strategy, prep_time)

Focus on:
- High-traffic events with 48+ hours notice
- Locations matching user preferences
- Revenue above user's threshold (${userPrefs.minimum_revenue_threshold})
- Weather-appropriate opportunities
- Required permits and compliance

Return ONLY a JSON array of opportunities, no other text.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: "You are a precise data analyst. Return only valid JSON arrays.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(completion.choices[0].message.content || "{}");
    return result.opportunities || [];
  } catch (error) {
    console.error("AI generation error:", error);
    // Fallback to rule-based opportunities
    return generateFallbackOpportunities(monitoringData, userPrefs);
  }
}

/**
 * Fallback opportunity generation (rule-based)
 */
function generateFallbackOpportunities(monitoringData: any[], userPrefs: any) {
  const opportunities = [];

  // Find high-value events
  for (const data of monitoringData.filter((d) => d.data_type === "event")) {
    const events = data.raw_data?.events || [];
    for (const event of events) {
      if (event.expected_attendance > 2000) {
        const predictedRevenue = Math.min(event.expected_attendance * 0.15, 5000);

        if (predictedRevenue >= userPrefs.minimum_revenue_threshold) {
          opportunities.push({
            opportunity_type: "event",
            title: `High-Traffic Event: ${event.name}`,
            description: `${event.name} at ${event.location} with ${event.expected_attendance} expected attendees. Perfect opportunity for high-volume sales.`,
            location: event.location,
            event_date: event.date,
            predicted_revenue: predictedRevenue,
            confidence_score: 0.75,
            priority: predictedRevenue > 3000 ? "high" : "medium",
            requirements: {
              permits_needed: ["special_event_permit", "mobile_vendor_permit"],
              pricing_strategy: "Premium pricing recommended due to high foot traffic",
              prep_time: "2 days minimum",
            },
          });
        }
      }
    }
  }

  // Find convention opportunities
  for (const data of monitoringData.filter((d) => d.data_type === "convention")) {
    const conventions = data.raw_data?.conventions || [];
    for (const conv of conventions) {
      const predictedRevenue = Math.min(conv.expected_attendance * 0.05, 8000);

      opportunities.push({
        opportunity_type: "event",
        title: `Convention Rush: ${conv.name}`,
        description: `${conv.name} brings ${conv.expected_attendance} attendees to ${conv.venue}. Position near convention center for maximum exposure.`,
        location: conv.venue,
        event_date: conv.start_date,
        predicted_revenue: predictedRevenue,
        confidence_score: 0.9,
        priority: "high",
        requirements: {
          permits_needed: ["convention_center_permit", "mobile_vendor_permit"],
          pricing_strategy: "Convention pricing (15-20% premium)",
          prep_time: "3-5 days",
        },
      });
    }
  }

  return opportunities.slice(0, 3); // Top 3 opportunities
}
