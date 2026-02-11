import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";
import { getCorsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    // Get authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Missing authorization header");
    }

    // Create Supabase client with user's auth token
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: { Authorization: authHeader },
        },
      }
    );

    // Verify user is authenticated
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      throw new Error("Not authenticated");
    }

    // Parse request body for optional deletion reason
    const body = await req.json().catch(() => ({}));
    const deletionReason = body.reason || null;

    // Step 1: Delete all user data via the database function
    const { data: deletionResult, error: dbError } = await supabaseClient.rpc(
      "delete_user_account",
      { deletion_reason: deletionReason }
    );

    if (dbError) {
      console.error("Database deletion error:", dbError);
      throw new Error("Failed to delete user data from database");
    }

    // Step 2: Delete the auth user using admin client
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(
      user.id
    );

    if (authError) {
      console.error("Auth deletion error:", authError);
      // Even if auth deletion fails, data is already deleted
      return new Response(
        JSON.stringify({
          success: false,
          message: "Account data deleted but auth user deletion failed. Please contact support.",
          data: deletionResult,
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

    // Success
    return new Response(
      JSON.stringify({
        success: true,
        message: "Account successfully deleted",
        data: deletionResult,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Delete account error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});