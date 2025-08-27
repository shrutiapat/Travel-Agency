"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Loader2, MapPin, Users, Calendar, Heart } from "lucide-react"
import type { TripGenerationForm } from "@/lib/types/database"

const COUNTRIES = [
  "Japan",
  "Italy",
  "France",
  "Spain",
  "Thailand",
  "Greece",
  "Portugal",
  "Turkey",
  "Morocco",
  "Peru",
  "India",
  "Vietnam",
  "Croatia",
  "Iceland",
  "Norway",
  "Australia",
  "New Zealand",
  "South Korea",
  "Mexico",
  "Egypt",
  "Jordan",
  "Nepal",
  "Sri Lanka",
  "Indonesia",
]

const TRAVEL_STYLES = [
  { value: "adventure", label: "Adventure", description: "Hiking, outdoor activities, thrills" },
  { value: "cultural", label: "Cultural", description: "Museums, history, local traditions" },
  { value: "relaxation", label: "Relaxation", description: "Beaches, spas, peaceful settings" },
  { value: "luxury", label: "Luxury", description: "High-end accommodations and experiences" },
  { value: "budget", label: "Budget", description: "Cost-effective, backpacker-friendly" },
  { value: "foodie", label: "Foodie", description: "Culinary experiences and local cuisine" },
  { value: "nightlife", label: "Nightlife", description: "Bars, clubs, entertainment" },
  { value: "nature", label: "Nature", description: "National parks, wildlife, landscapes" },
]

const INTERESTS = [
  "Art & Museums",
  "Food & Drink",
  "History",
  "Architecture",
  "Nature & Wildlife",
  "Adventure Sports",
  "Photography",
  "Shopping",
  "Music & Festivals",
  "Beaches",
  "Mountains",
  "Local Culture",
  "Nightlife",
  "Wellness & Spa",
  "Religious Sites",
]

const GROUP_TYPES = [
  { value: "solo", label: "Solo Travel", icon: "👤" },
  { value: "couple", label: "Couple", icon: "💑" },
  { value: "family", label: "Family", icon: "👨‍👩‍👧‍👦" },
  { value: "friends", label: "Friends", icon: "👥" },
]

const BUDGET_RANGES = [
  { value: "budget", label: "Budget", description: "₹4,000-8,000/day", icon: "₹" },
  { value: "mid-range", label: "Mid-Range", description: "₹8,000-20,000/day", icon: "₹₹" },
  { value: "luxury", label: "Luxury", description: "₹20,000+/day", icon: "₹₹₹" },
]

export function TripGeneratorForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<TripGenerationForm>({
    country: "",
    travelStyle: "",
    interests: [],
    groupType: "",
    budgetRange: "",
    durationDays: 7,
    additionalRequests: "",
  })

  const handleInterestToggle = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Store form data in sessionStorage for the results page
      sessionStorage.setItem("tripFormData", JSON.stringify(formData))

      // Navigate to results page
      router.push("/generate/results")
    } catch (error) {
      console.error("Error generating trip:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Destination */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-blue-600" />
          <Label htmlFor="country" className="text-lg font-semibold">
            Where do you want to go?
          </Label>
        </div>
        <Select
          value={formData.country}
          onValueChange={(value) => setFormData((prev) => ({ ...prev, country: value }))}
        >
          <SelectTrigger className="h-12">
            <SelectValue placeholder="Select a destination" />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map((country) => (
              <SelectItem key={country} value={country}>
                {country}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Travel Style */}
      <div className="space-y-4">
        <Label className="text-lg font-semibold">What's your travel style?</Label>
        <div className="grid md:grid-cols-2 gap-3">
          {TRAVEL_STYLES.map((style) => (
            <Card
              key={style.value}
              className={`cursor-pointer transition-all hover:shadow-md ${
                formData.travelStyle === style.value ? "ring-2 ring-blue-600 bg-blue-50" : ""
              }`}
              onClick={() => setFormData((prev) => ({ ...prev, travelStyle: style.value }))}
            >
              <CardContent className="p-4">
                <div className="font-medium">{style.label}</div>
                <div className="text-sm text-gray-600">{style.description}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Interests */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-rose-600" />
          <Label className="text-lg font-semibold">What interests you? (Select multiple)</Label>
        </div>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((interest) => (
            <Badge
              key={interest}
              variant={formData.interests.includes(interest) ? "default" : "outline"}
              className="cursor-pointer px-3 py-2 text-sm hover:bg-blue-100"
              onClick={() => handleInterestToggle(interest)}
            >
              {interest}
            </Badge>
          ))}
        </div>
      </div>

      {/* Group Type */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-emerald-600" />
          <Label className="text-lg font-semibold">Who are you traveling with?</Label>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {GROUP_TYPES.map((group) => (
            <Card
              key={group.value}
              className={`cursor-pointer transition-all hover:shadow-md ${
                formData.groupType === group.value ? "ring-2 ring-emerald-600 bg-emerald-50" : ""
              }`}
              onClick={() => setFormData((prev) => ({ ...prev, groupType: group.value }))}
            >
              <CardContent className="p-4 text-center">
                <div className="text-2xl mb-2">{group.icon}</div>
                <div className="font-medium text-sm">{group.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Budget Range */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="h-5 w-5 text-amber-600">₹</span>
          <Label className="text-lg font-semibold">What's your budget range?</Label>
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          {BUDGET_RANGES.map((budget) => (
            <Card
              key={budget.value}
              className={`cursor-pointer transition-all hover:shadow-md ${
                formData.budgetRange === budget.value ? "ring-2 ring-amber-600 bg-amber-50" : ""
              }`}
              onClick={() => setFormData((prev) => ({ ...prev, budgetRange: budget.value }))}
            >
              <CardContent className="p-4 text-center">
                <div className="text-xl mb-2">{budget.icon}</div>
                <div className="font-medium">{budget.label}</div>
                <div className="text-sm text-gray-600">{budget.description}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Duration */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-purple-600" />
          <Label htmlFor="duration" className="text-lg font-semibold">
            How many days?
          </Label>
        </div>
        <Input
          id="duration"
          type="number"
          min="1"
          max="30"
          value={formData.durationDays}
          onChange={(e) => setFormData((prev) => ({ ...prev, durationDays: Number.parseInt(e.target.value) || 1 }))}
          className="h-12"
        />
      </div>

      {/* Additional Requests */}
      <div className="space-y-3">
        <Label htmlFor="additional" className="text-lg font-semibold">
          Any special requests or preferences?
        </Label>
        <Textarea
          id="additional"
          placeholder="e.g., vegetarian restaurants, accessible accommodations, specific activities..."
          value={formData.additionalRequests}
          onChange={(e) => setFormData((prev) => ({ ...prev, additionalRequests: e.target.value }))}
          className="min-h-20"
        />
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        size="lg"
        className="w-full text-lg py-6"
        disabled={
          isLoading || !formData.country || !formData.travelStyle || !formData.groupType || !formData.budgetRange
        }
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Generating Your Perfect Trip...
          </>
        ) : (
          "Generate My Trip Itinerary"
        )}
      </Button>
    </form>
  )
}
