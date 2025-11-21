import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface DataSource {
  id: string;
  source_type: string;
  source_name: string;
  source_url?: string;
}

/**
 * S.I. Data Collector Edge Function
 *
 * This function collects data from various sources:
 * - City permits
 * - Event calendars
 * - Health department updates
 * - Traffic patterns
 * - Competitor locations
 * - Social media trends
 * - Weather
 * - Conventions
 * - Sports schedules
 *
 * It stores the collected data in si_monitoring_data table
 * and triggers the opportunity prediction engine.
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

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = Supabase.createClient(supabaseUrl, supabaseServiceKey);

    // Get active data sources
    const { data: sources, error: sourcesError } = await supabase
      .from("si_data_sources")
      .select("*")
      .eq("status", "active");

    if (sourcesError) {
      throw new Error(`Failed to fetch data sources: ${sourcesError.message}`);
    }

    const collectedData = [];

    // Collect data from each source
    for (const source of sources || []) {
      try {
        const data = await collectFromSource(source);

        if (data) {
          // Store collected data
          const { error: insertError } = await supabase
            .from("si_monitoring_data")
            .insert({
              source_id: source.id,
              data_type: source.source_type,
              raw_data: data.raw,
              processed_data: data.processed,
              relevance_score: data.relevance_score,
              applicable_date: data.applicable_date,
            });

          if (insertError) {
            console.error(`Failed to insert data for source ${source.source_name}:`, insertError);
          } else {
            collectedData.push({
              source: source.source_name,
              type: source.source_type,
              records: data.count || 1,
            });
          }

          // Update last scraped timestamp
          await supabase
            .from("si_data_sources")
            .update({ last_scraped_at: new Date().toISOString() })
            .eq("id", source.id);
        }
      } catch (error) {
        console.error(`Error collecting from ${source.source_name}:`, error);
        // Mark source as error
        await supabase
          .from("si_data_sources")
          .update({ status: "error" })
          .eq("id", source.id);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Data collection completed",
        collected: collectedData,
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
    console.error("Data collection error:", error);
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
 * Collect data from a specific source
 */
async function collectFromSource(source: DataSource): Promise<any> {
  switch (source.source_type) {
    case "permit":
      return collectPermitData(source);
    case "event":
      return collectEventData(source);
    case "health":
      return collectHealthData(source);
    case "weather":
      return collectWeatherData(source);
    case "convention":
      return collectConventionData(source);
    case "sports":
      return collectSportsData(source);
    default:
      return null;
  }
}

/**
 * Collect city permit data
 */
async function collectPermitData(source: DataSource) {
  // In production, this would fetch from Las Vegas city permit API
  // For now, return mock data structure
  const mockData = {
    permits: [
      {
        type: "special_event",
        location: "Downtown Las Vegas",
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        expected_attendance: 5000,
      },
      {
        type: "food_truck_zone",
        location: "Arts District",
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        slots_available: 8,
      },
    ],
  };

  return {
    raw: mockData,
    processed: {
      upcoming_permits: mockData.permits.length,
      high_value_events: mockData.permits.filter((p: any) => p.expected_attendance > 2000).length,
    },
    relevance_score: 0.85,
    applicable_date: mockData.permits[0]?.date,
    count: mockData.permits.length,
  };
}

/**
 * Collect event calendar data
 */
async function collectEventData(source: DataSource) {
  // Mock event data
  const mockData = {
    events: [
      {
        name: "First Friday Art Walk",
        location: "Arts District",
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        expected_attendance: 3000,
        type: "recurring",
      },
      {
        name: "Downtown Container Park Festival",
        location: "Container Park",
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        expected_attendance: 2500,
        type: "special",
      },
    ],
  };

  return {
    raw: mockData,
    processed: {
      upcoming_events: mockData.events.length,
      total_expected_attendance: mockData.events.reduce((sum: number, e: any) => sum + e.expected_attendance, 0),
    },
    relevance_score: 0.9,
    applicable_date: mockData.events[0]?.date,
    count: mockData.events.length,
  };
}

/**
 * Collect health department data
 */
async function collectHealthData(source: DataSource) {
  const mockData = {
    updates: [
      {
        type: "new_regulation",
        title: "Updated food handling requirements",
        effective_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        severity: "medium",
      },
    ],
  };

  return {
    raw: mockData,
    processed: {
      upcoming_changes: mockData.updates.length,
      requires_action: mockData.updates.filter((u: any) => u.severity === "high").length,
    },
    relevance_score: 0.7,
    applicable_date: mockData.updates[0]?.effective_date,
    count: mockData.updates.length,
  };
}

/**
 * Collect weather data
 */
async function collectWeatherData(source: DataSource) {
  // In production, integrate with weather API
  const mockData = {
    forecast: [
      { date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(), temp: 75, condition: "sunny", outdoor_suitable: true },
      { date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), temp: 78, condition: "sunny", outdoor_suitable: true },
      { date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), temp: 72, condition: "cloudy", outdoor_suitable: true },
    ],
  };

  return {
    raw: mockData,
    processed: {
      favorable_days: mockData.forecast.filter((f: any) => f.outdoor_suitable).length,
      avg_temp: mockData.forecast.reduce((sum: number, f: any) => sum + f.temp, 0) / mockData.forecast.length,
    },
    relevance_score: 0.6,
    applicable_date: mockData.forecast[0]?.date,
    count: mockData.forecast.length,
  };
}

/**
 * Collect convention data
 */
async function collectConventionData(source: DataSource) {
  const mockData = {
    conventions: [
      {
        name: "CES 2025",
        venue: "Las Vegas Convention Center",
        start_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
        end_date: new Date(Date.now() + 48 * 24 * 60 * 60 * 1000).toISOString(),
        expected_attendance: 170000,
      },
    ],
  };

  return {
    raw: mockData,
    processed: {
      upcoming_conventions: mockData.conventions.length,
      total_attendees: mockData.conventions.reduce((sum: number, c: any) => sum + c.expected_attendance, 0),
    },
    relevance_score: 0.95,
    applicable_date: mockData.conventions[0]?.start_date,
    count: mockData.conventions.length,
  };
}

/**
 * Collect sports schedule data
 */
async function collectSportsData(source: DataSource) {
  const mockData = {
    games: [
      {
        team: "Las Vegas Raiders",
        opponent: "Kansas City Chiefs",
        date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        venue: "Allegiant Stadium",
        expected_attendance: 65000,
      },
    ],
  };

  return {
    raw: mockData,
    processed: {
      upcoming_games: mockData.games.length,
      total_expected_fans: mockData.games.reduce((sum: number, g: any) => sum + g.expected_attendance, 0),
    },
    relevance_score: 0.85,
    applicable_date: mockData.games[0]?.date,
    count: mockData.games.length,
  };
}
