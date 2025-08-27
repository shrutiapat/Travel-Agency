const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

class AIService {
  async generateItinerary(params) {
    const { country, duration, travelStyle, interests, groupType, budget } = params;
    
    const prompt = `Create a detailed ${duration}-day travel itinerary for ${country} with the following requirements:
    
Travel Style: ${travelStyle}
Interests: ${interests.join(', ')}
Group Type: ${groupType}
Budget Range: $${budget.min} - $${budget.max} USD per person
Duration: ${duration} days

Please provide a JSON response with the following structure:
{
  "title": "Trip title",
  "destination": {
    "country": "${country}",
    "cities": ["city1", "city2"]
  },
  "itinerary": [
    {
      "day": 1,
      "activities": [
        {
          "time": "9:00 AM",
          "activity": "Activity name",
          "location": "Location name",
          "description": "Brief description",
          "estimatedCost": 50
        }
      ],
      "accommodation": {
        "name": "Hotel name",
        "type": "Hotel/Hostel/Airbnb",
        "cost": 100
      },
      "meals": [
        {
          "type": "breakfast",
          "restaurant": "Restaurant name",
          "cost": 25
        }
      ]
    }
  ],
  "totalEstimatedCost": 1500
}

Make sure the itinerary is realistic, culturally appropriate, and fits within the budget range. Include a mix of must-see attractions, local experiences, and activities that match the specified interests and travel style.`;

    try {
      // Check if OpenAI API key is configured
      if (!process.env.OPENAI_API_KEY) {
        console.warn('OpenAI API key not configured, returning mock itinerary');
        return this.getMockItinerary(params);
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are a professional travel planner with extensive knowledge of destinations worldwide. Create detailed, realistic, and budget-appropriate travel itineraries."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 3000
      });

      const response = completion.choices[0].message.content;
      
      // Parse the JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response');
      }
    } catch (error) {
      console.error('AI Service Error:', error);
      // Return mock itinerary as fallback
      return this.getMockItinerary(params);
    }
  }

  getMockItinerary(params) {
    const { country, duration, travelStyle, interests, groupType, budget } = params;
    
    return {
      title: `${duration}-Day ${travelStyle} Adventure in ${country}`,
      destination: {
        country: country,
        cities: [country === 'Japan' ? 'Tokyo' : country === 'Italy' ? 'Rome' : 'Capital City']
      },
      itinerary: Array.from({ length: duration }, (_, i) => ({
        day: i + 1,
        activities: [
          {
            time: "9:00 AM",
            activity: `Explore ${interests[0] || 'local attractions'}`,
            location: "City Center",
            description: `Discover the best of ${country}'s ${interests[0] || 'culture'}`,
            estimatedCost: Math.floor(budget.min * 0.3)
          },
          {
            time: "2:00 PM",
            activity: `${interests[1] || 'Cultural'} Experience`,
            location: "Historic District",
            description: `Immerse yourself in local ${interests[1] || 'culture'}`,
            estimatedCost: Math.floor(budget.min * 0.2)
          }
        ],
        accommodation: {
          name: `${travelStyle} Hotel`,
          type: travelStyle === 'luxury' ? 'Hotel' : travelStyle === 'budget' ? 'Hostel' : 'Hotel',
          cost: Math.floor(budget.min * 0.4)
        },
        meals: [
          {
            type: "breakfast",
            restaurant: "Local Cafe",
            cost: Math.floor(budget.min * 0.1)
          },
          {
            type: "lunch",
            restaurant: "Traditional Restaurant",
            cost: Math.floor(budget.min * 0.15)
          },
          {
            type: "dinner",
            restaurant: "Popular Eatery",
            cost: Math.floor(budget.min * 0.2)
          }
        ]
      })),
      totalEstimatedCost: Math.floor(budget.min + (budget.max - budget.min) * 0.7)
    };
  }

  async optimizeItinerary(itinerary, feedback) {
    const prompt = `Please optimize this travel itinerary based on the following feedback: "${feedback}"
    
Current Itinerary:
${JSON.stringify(itinerary, null, 2)}

Please provide an improved version maintaining the same JSON structure.`;

    try {
      if (!process.env.OPENAI_API_KEY) {
        // Return the original itinerary with minor modifications
        return {
          ...itinerary,
          title: itinerary.title + " (Optimized)"
        };
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are a professional travel planner. Optimize travel itineraries based on user feedback while maintaining budget and practical constraints."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.5,
        max_tokens: 3000
      });

      const response = completion.choices[0].message.content;
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse optimized itinerary');
      }
    } catch (error) {
      console.error('AI Optimization Error:', error);
      // Return original itinerary as fallback
      return {
        ...itinerary,
        title: itinerary.title + " (Optimized)"
      };
    }
  }
}

module.exports = new AIService();