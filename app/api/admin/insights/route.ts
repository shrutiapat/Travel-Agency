import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Check if user is admin
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: adminUser } = await supabase.from("admin_users").select("*").eq("id", user.id).single()
    if (!adminUser) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    // Fetch recent data for analysis
    const [bookingsResult, tripsResult] = await Promise.all([
      supabase
        .from("bookings")
        .select("*, trip:trips(country, travel_style, interests)")
        .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()) // Last 30 days
        .limit(100),
      supabase
        .from("trips")
        .select("country, travel_style, interests, budget_range, group_type")
        .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()) // Last 30 days
        .limit(100),
    ])

    const bookings = bookingsResult.data || []
    const trips = tripsResult.data || []

    if (bookings.length === 0 && trips.length === 0) {
      return NextResponse.json({
        insights: {
          summary:
            "Not enough data available for meaningful insights. Check back when you have more bookings and trips.",
          trends: [],
          recommendations: [],
        },
      })
    }

    const prompt = `You are a travel industry analyst. Analyze this travel agency data and provide actionable business insights.

BOOKING DATA (Last 30 days):
${JSON.stringify(bookings.slice(0, 20), null, 2)}

TRIP GENERATION DATA (Last 30 days):
${JSON.stringify(trips.slice(0, 20), null, 2)}

IMPORTANT: All financial figures should be referenced in Indian Rupees (₹).

Provide insights in this JSON format:
{
  "summary": "2-3 sentence overview of key findings",
  "trends": [
    "3-5 specific trends you observe (e.g., 'Japan bookings increased 40%', 'Adventure travel is popular with couples')"
  ],
  "recommendations": [
    "3-5 actionable business recommendations based on the data"
  ]
}

Focus on:
- Popular destinations and travel styles
- Booking patterns and conversion rates
- Customer preferences by group type
- Seasonal trends
- Revenue opportunities (mention amounts in ₹)`

    const { text } = await generateText({
      model: groq("llama3-70b-8192"),
      prompt,
      maxTokens: 1500,
      temperature: 0.3,
    })

    let insights
    try {
      insights = JSON.parse(text)
    } catch (parseError) {
      console.error("Failed to parse insights:", parseError)
      insights = {
        summary: "Analysis completed but formatting error occurred.",
        trends: ["Unable to parse detailed trends at this time."],
        recommendations: ["Please try again later for detailed recommendations."],
      }
    }

    return NextResponse.json({ insights })
  } catch (error) {
    console.error("Error generating insights:", error)
    return NextResponse.json({ error: "Failed to generate insights" }, { status: 500 })
  }
}
