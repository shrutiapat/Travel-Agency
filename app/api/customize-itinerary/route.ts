import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"

interface CustomizationRequest {
  originalItinerary: any
  customizationRequest: string
  tripDetails: {
    country: string
    durationDays: number
    budgetRange: string
    groupType: string
  }
}

export async function POST(request: NextRequest) {
  try {
    const { originalItinerary, customizationRequest, tripDetails }: CustomizationRequest = await request.json()

    if (!originalItinerary || !customizationRequest || !tripDetails) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const prompt = `You are an expert travel planner. A traveler has requested modifications to their existing itinerary.

ORIGINAL ITINERARY:
${JSON.stringify(originalItinerary, null, 2)}

TRIP DETAILS:
- Destination: ${tripDetails.country}
- Duration: ${tripDetails.durationDays} days
- Budget: ${tripDetails.budgetRange}
- Group: ${tripDetails.groupType}

CUSTOMIZATION REQUEST:
"${customizationRequest}"

Please modify the itinerary according to the request while:
1. Maintaining the same JSON structure
2. Keeping the same number of days
3. Staying within the budget range
4. Ensuring logical flow and timing
5. Preserving the quality and detail level
6. Using Indian Rupees (₹) for all costs and pricing

IMPORTANT: All costs must be in Indian Rupees (₹). Use realistic Indian pricing.

Return the complete modified itinerary in the same JSON format as the original.`

    const { text } = await generateText({
      model: groq("llama3-70b-8192"),
      prompt,
      maxTokens: 4000,
      temperature: 0.5,
    })

    let customizedItinerary
    try {
      customizedItinerary = JSON.parse(text)
    } catch (parseError) {
      console.error("Failed to parse customized itinerary:", parseError)
      throw new Error("Invalid response format from AI")
    }

    return NextResponse.json({ itinerary: customizedItinerary })
  } catch (error) {
    console.error("Error customizing itinerary:", error)
    return NextResponse.json({ error: "Failed to customize itinerary" }, { status: 500 })
  }
}
