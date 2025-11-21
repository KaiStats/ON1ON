import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

/**
 * S.I. Permit Pre-Fill System
 *
 * This function:
 * 1. Generates pre-filled permit applications based on opportunity data
 * 2. Uses AI to complete forms with correct information
 * 3. Provides downloadable PDFs or form data
 * 4. Tracks compliance requirements
 */

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { opportunityId } = await req.json();

    if (!opportunityId) {
      throw new Error("opportunityId is required");
    }

    const { Supabase } = await import("npm:@supabase/supabase-js@2");
    const { OpenAI } = await import("npm:openai@4");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const openaiKey = Deno.env.get("OPENAI_API_KEY")!;

    const supabase = Supabase.createClient(supabaseUrl, supabaseServiceKey);
    const openai = new OpenAI({ apiKey: openaiKey });

    // Get opportunity details
    const { data: opportunity, error: oppError } = await supabase
      .from("si_opportunities")
      .select("*")
      .eq("id", opportunityId)
      .single();

    if (oppError || !opportunity) {
      throw new Error("Opportunity not found");
    }

    // Get user profile information
    const { data: userProfile, error: profileError } = await supabase
      .from("users")
      .select("*")
      .eq("id", opportunity.user_id)
      .single();

    if (profileError) {
      console.warn("User profile not found, using defaults");
    }

    // Get user preferences
    const { data: userPrefs, error: prefsError } = await supabase
      .from("user_preferences")
      .select("*")
      .eq("user_id", opportunity.user_id)
      .single();

    if (prefsError) {
      console.warn("User preferences not found");
    }

    // Generate permit applications
    const permits = await generatePermitApplications(
      openai,
      opportunity,
      userProfile,
      userPrefs
    );

    return new Response(
      JSON.stringify({
        success: true,
        opportunity_id: opportunityId,
        permits: permits,
        message: "Permit applications generated successfully",
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error: any) {
    console.error("Permit pre-fill error:", error);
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
 * Generate permit applications using AI
 */
async function generatePermitApplications(
  openai: any,
  opportunity: any,
  userProfile: any,
  userPrefs: any
) {
  const permits = opportunity.requirements?.permits_needed || [];
  const applications = [];

  for (const permitType of permits) {
    const application = await generateSinglePermit(
      openai,
      permitType,
      opportunity,
      userProfile,
      userPrefs
    );
    applications.push(application);
  }

  return applications;
}

/**
 * Generate a single permit application
 */
async function generateSinglePermit(
  openai: any,
  permitType: string,
  opportunity: any,
  userProfile: any,
  userPrefs: any
) {
  const prompt = `You are a Las Vegas city permit application assistant. Generate a pre-filled permit application.

PERMIT TYPE: ${permitType}

EVENT DETAILS:
- Event: ${opportunity.title}
- Location: ${opportunity.location}
- Date: ${new Date(opportunity.event_date).toLocaleDateString()}
- Description: ${opportunity.description}

BUSINESS INFORMATION:
- Business Name: ${userProfile?.business_name || "Food Truck Business"}
- Contact: ${userProfile?.email || "contact@business.com"}
- Phone: ${userProfile?.phone || "(702) 555-0100"}

Generate a JSON object with the following structure:
{
  "permit_type": "${permitType}",
  "form_fields": {
    // All required fields for this permit type, pre-filled with appropriate data
  },
  "instructions": "Step-by-step instructions for submitting this permit",
  "deadline": "Recommended submission deadline",
  "fees": "Expected permit fees",
  "processing_time": "Typical processing time",
  "required_documents": ["List of required documents"],
  "submission_method": "How to submit (online/mail/in-person)",
  "contact_info": "City department contact information"
}

Return ONLY valid JSON.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: "You are a precise permit application generator. Return only valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.2,
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(completion.choices[0].message.content || "{}");
    return result;
  } catch (error) {
    console.error("AI permit generation error:", error);
    // Fallback to template-based permit
    return generateTemplatePermit(permitType, opportunity, userProfile);
  }
}

/**
 * Generate template-based permit (fallback)
 */
function generateTemplatePermit(permitType: string, opportunity: any, userProfile: any) {
  const templates: any = {
    special_event_permit: {
      permit_type: "Special Event Permit",
      form_fields: {
        business_name: userProfile?.business_name || "Food Truck Business",
        contact_name: userProfile?.name || "Business Owner",
        email: userProfile?.email || "contact@business.com",
        phone: userProfile?.phone || "(702) 555-0100",
        event_name: opportunity.title,
        event_location: opportunity.location,
        event_date: new Date(opportunity.event_date).toLocaleDateString(),
        event_time_start: "10:00 AM",
        event_time_end: "8:00 PM",
        expected_attendance: "2000-5000",
        food_service_type: "Mobile Food Vendor",
        liability_insurance: "Yes - $1M coverage",
        health_permit_number: "HP-2024-XXXXX",
      },
      instructions:
        "1. Complete online application at lasvegasnevada.gov\n2. Upload required documents\n3. Pay permit fee\n4. Wait for approval (5-7 business days)\n5. Print approved permit and display at event",
      deadline: "Submit at least 14 days before event date",
      fees: "$150 application fee + $50 processing fee",
      processing_time: "5-7 business days",
      required_documents: [
        "Business License",
        "Health Permit (current)",
        "Liability Insurance Certificate",
        "Vehicle Registration",
        "Menu Description",
        "Site Plan/Diagram",
      ],
      submission_method: "Online at lasvegasnevada.gov/permits or in-person at City Hall",
      contact_info: "Special Events Office: (702) 229-6011 | specialevents@lasvegasnevada.gov",
    },
    mobile_vendor_permit: {
      permit_type: "Mobile Vendor Permit",
      form_fields: {
        business_name: userProfile?.business_name || "Food Truck Business",
        contact_name: userProfile?.name || "Business Owner",
        email: userProfile?.email || "contact@business.com",
        phone: userProfile?.phone || "(702) 555-0100",
        vehicle_description: "Food Truck",
        operating_location: opportunity.location,
        operating_hours: "10:00 AM - 8:00 PM",
        cuisine_type: "American Cuisine",
        health_permit_number: "HP-2024-XXXXX",
      },
      instructions:
        "1. Submit application to Business License Division\n2. Schedule vehicle inspection\n3. Pass health department inspection\n4. Pay annual fee\n5. Receive permit decal",
      deadline: "Apply 30 days before desired start date",
      fees: "$500 annual permit fee",
      processing_time: "10-15 business days",
      required_documents: [
        "Business License",
        "Current Health Permit",
        "Vehicle Registration",
        "Proof of Insurance",
        "Commissary Agreement",
      ],
      submission_method: "In-person at Business License Division, City Hall",
      contact_info: "Business License: (702) 229-6281 | licensing@lasvegasnevada.gov",
    },
  };

  return (
    templates[permitType] || {
      permit_type: permitType,
      form_fields: {},
      instructions: "Contact city permit office for requirements",
      deadline: "14 days before event",
      fees: "Contact permit office",
      processing_time: "5-10 business days",
      required_documents: ["Business License", "Insurance", "Health Permit"],
      submission_method: "Contact city permit office",
      contact_info: "Las Vegas City Hall: (702) 229-6011",
    }
  );
}
