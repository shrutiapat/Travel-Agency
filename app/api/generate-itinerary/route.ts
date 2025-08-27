import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"
import type { TripGenerationForm } from "@/lib/types/database"

const generateItineraryPrompt = (formData: TripGenerationForm) => {
  const interestsText = formData.interests.length > 0 ? formData.interests.join(", ") : "general sightseeing"
  const additionalContext = formData.additionalRequests
    ? `\n\nSpecial Requirements: ${formData.additionalRequests}`
    : ""

  return `Create a ${formData.durationDays}-day travel itinerary for ${formData.country}.

REQUIREMENTS:
- Travel Style: ${formData.travelStyle}
- Interests: ${interestsText}
- Group: ${formData.groupType}
- Budget: ${formData.budgetRange}${additionalContext}

IMPORTANT: Return ONLY valid JSON. No explanations, no text before or after the JSON.
All costs should be in Indian Rupees (₹). Use realistic Indian pricing.

JSON Format:
{
  "title": "Trip title",
  "overview": "Brief description",
  "totalEstimatedCost": "₹X,XXX - ₹X,XXX per person",
  "bestTimeToVisit": "Best months",
  "days": [
    {
      "day": 1,
      "title": "Day title",
      "activities": [
        {
          "time": "9:00 AM",
          "activity": "Activity name",
          "location": "Location",
          "description": "Why visit",
          "estimatedCost": "₹XXX"
        }
      ],
      "meals": [
        {
          "type": "breakfast",
          "restaurant": "Restaurant name",
          "cuisine": "Cuisine type",
          "estimatedCost": "₹XXX"
        }
      ],
      "accommodation": {
        "name": "Hotel name",
        "type": "Hotel type",
        "location": "Area",
        "estimatedCost": "₹X,XXX per night"
      }
    }
  ],
  "tips": ["Tip 1", "Tip 2", "Tip 3", "Tip 4", "Tip 5"],
  "packingList": ["Item 1", "Item 2", "Item 3", "Item 4", "Item 5"]
}

Create exactly ${formData.durationDays} days. Return only the JSON object.`
}

function extractJsonFromText(text: string): string {
  // First try to parse the text as-is
  try {
    JSON.parse(text)
    return text
  } catch {
    // If that fails, try to extract JSON from within the text
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return jsonMatch[0]
    }

    // If no JSON found, throw error
    throw new Error("No valid JSON found in response")
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData: TripGenerationForm = await request.json()

    if (!formData.country || !formData.travelStyle || !formData.groupType || !formData.budgetRange) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (formData.durationDays < 1 || formData.durationDays > 30) {
      return NextResponse.json({ error: "Duration must be between 1 and 30 days" }, { status: 400 })
    }

    const prompt = generateItineraryPrompt(formData)

    let attempts = 0
    const maxAttempts = 3
    let lastError: Error | null = null

    while (attempts < maxAttempts) {
      try {
        console.log(`[v0] AI generation attempt ${attempts + 1}`)

        const { text } = await generateText({
          model: groq("llama-3.1-8b-instant"),
          prompt,
          maxTokens: 4000,
          temperature: 0.1,
        })

        console.log(`[v0] Raw AI response length: ${text.length}`)
        console.log(`[v0] Response starts with: ${text.substring(0, 100)}...`)

        let itinerary
        try {
          const cleanedJson = extractJsonFromText(text.trim())
          console.log(`[v0] Extracted JSON starts with: ${cleanedJson.substring(0, 100)}...`)

          itinerary = JSON.parse(cleanedJson)

          if (!itinerary.title || !itinerary.overview) {
            throw new Error("Missing required title or overview")
          }

          // Ensure arrays exist with defaults
          if (!itinerary.days || !Array.isArray(itinerary.days)) {
            throw new Error("Invalid or missing days array")
          }

          if (!itinerary.tips || !Array.isArray(itinerary.tips)) {
            itinerary.tips = ["Check local weather", "Learn basic phrases", "Carry local currency"]
          }

          if (!itinerary.packingList || !Array.isArray(itinerary.packingList)) {
            itinerary.packingList = ["Comfortable shoes", "Weather-appropriate clothing", "Travel documents"]
          }

          // Validate each day has required structure
          itinerary.days.forEach((day: any, index: number) => {
            if (!day.activities || !Array.isArray(day.activities)) {
              day.activities = []
            }
            if (!day.meals || !Array.isArray(day.meals)) {
              day.meals = []
            }
            if (!day.day) {
              day.day = index + 1
            }
            if (!day.title) {
              day.title = `Day ${day.day}`
            }
          })

          console.log("[v0] Successfully generated and validated itinerary")
          return NextResponse.json({ itinerary })
        } catch (parseError) {
          console.error(`[v0] JSON parsing failed on attempt ${attempts + 1}:`, parseError)
          console.error(`[v0] Failed text: ${text.substring(0, 300)}...`)
          throw new Error(`JSON parsing error: ${parseError}`)
        }
      } catch (error) {
        lastError = error as Error
        attempts++
        console.error(`[v0] AI generation attempt ${attempts} failed:`, error)

        if (attempts < maxAttempts) {
          const delay = 1000 + attempts * 500
          console.log(`[v0] Waiting ${delay}ms before retry...`)
          await new Promise((resolve) => setTimeout(resolve, delay))
        }
      }
    }

    console.error("[v0] All AI generation attempts failed:", lastError)
    return NextResponse.json(
      {
        error: "Unable to generate itinerary. Please try again with different parameters.",
        details: process.env.NODE_ENV === "development" ? lastError?.message : undefined,
      },
      { status: 500 },
    )
  } catch (error) {
    console.error("[v0] Error in generate-itinerary API:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: process.env.NODE_ENV === "development" ? (error as Error).message : undefined,
      },
      { status: 500 },
    )
  }
}
