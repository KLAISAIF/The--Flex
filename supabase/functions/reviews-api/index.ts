import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const url = new URL(req.url);
    const path = url.pathname;

    // Create Supabase client with auth context
    const authHeader = req.headers.get("Authorization");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: authHeader ? { Authorization: authHeader } : {},
        },
      }
    );

    // GET /reviews-api - Get all reviews (with optional filters)
    if (req.method === "GET" && path === "/reviews-api") {
      const listingName = url.searchParams.get("listing");
      const channel = url.searchParams.get("channel");
      const minRating = url.searchParams.get("minRating");
      const approved = url.searchParams.get("approved");

      let query = supabase.from("reviews").select("*").order("submitted_at", { ascending: false });

      if (listingName) {
        query = query.eq("listing_name", listingName);
      }
      if (channel) {
        query = query.eq("channel", channel);
      }
      if (minRating) {
        query = query.gte("rating", parseInt(minRating));
      }
      if (approved !== null) {
        query = query.eq("is_approved", approved === "true");
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      return new Response(JSON.stringify({ success: true, data }), {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    }

    // PATCH /reviews-api/:id - Update review approval status
    if (req.method === "PATCH" && path.startsWith("/reviews-api/")) {
      const id = path.split("/").pop();
      const body = await req.json();

      const { data, error } = await supabase
        .from("reviews")
        .update({ is_approved: body.is_approved, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      return new Response(JSON.stringify({ success: true, data }), {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    }

    // GET /reviews-api/stats - Get review statistics
    if (req.method === "GET" && path === "/reviews-api/stats") {
      const { data: allReviews, error } = await supabase
        .from("reviews")
        .select("listing_name, rating, channel, is_approved");

      if (error) {
        throw error;
      }

      // Calculate statistics
      const stats: Record<string, any> = {};
      
      allReviews?.forEach((review) => {
        if (!stats[review.listing_name]) {
          stats[review.listing_name] = {
            listing_name: review.listing_name,
            total_reviews: 0,
            approved_reviews: 0,
            avg_rating: 0,
            ratings: [],
            channels: {},
          };
        }

        stats[review.listing_name].total_reviews++;
        if (review.is_approved) {
          stats[review.listing_name].approved_reviews++;
        }
        if (review.rating) {
          stats[review.listing_name].ratings.push(review.rating);
        }
        stats[review.listing_name].channels[review.channel] = 
          (stats[review.listing_name].channels[review.channel] || 0) + 1;
      });

      // Calculate averages
      Object.values(stats).forEach((stat: any) => {
        if (stat.ratings.length > 0) {
          stat.avg_rating = 
            stat.ratings.reduce((a: number, b: number) => a + b, 0) / stat.ratings.length;
        }
        delete stat.ratings; // Remove raw ratings array
      });

      return new Response(
        JSON.stringify({ success: true, data: Object.values(stats) }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: "Route not found" }),
      {
        status: 404,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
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