"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { BookingForm } from "@/components/booking-form"
import Link from "next/link"
import {
  ArrowLeft,
  Compass,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Calendar,
  Bookmark,
  Share2,
  Loader2,
  Wand2,
} from "lucide-react"
import type { TripGenerationForm } from "@/lib/types/database"

interface ItineraryDay {
  day: number
  title: string
  activities: {
    time: string
    activity: string
    location: string
    description: string
    estimatedCost?: string
  }[]
  meals: {
    type: "breakfast" | "lunch" | "dinner"
    restaurant: string
    cuisine: string
    estimatedCost: string
  }[]
  accommodation?: {
    name: string
    type: string
    location: string
    estimatedCost: string
  }
}

interface GeneratedItinerary {
  title: string
  overview: string
  totalEstimatedCost: string
  bestTimeToVisit: string
  days: ItineraryDay[]
  tips: string[]
  packingList: string[]
}

export default function ResultsPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<TripGenerationForm | null>(null)
  const [itinerary, setItinerary] = useState<GeneratedItinerary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false)
  const [isCustomizing, setIsCustomizing] = useState(false)
  const [customizationRequest, setCustomizationRequest] = useState("")

  useEffect(() => {
    const storedData = sessionStorage.getItem("tripFormData")
    if (!storedData) {
      router.push("/generate")
      return
    }

    const data = JSON.parse(storedData) as TripGenerationForm
    setFormData(data)

    generateItinerary(data)
  }, [router])

  const generateItinerary = async (data: TripGenerationForm) => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch("/api/generate-itinerary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error("Failed to generate itinerary")
      }

      const result = await response.json()
      setItinerary(result.itinerary)
    } catch (err) {
      setError("Failed to generate your itinerary. Please try again.")
      console.error("Error generating itinerary:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCustomization = async () => {
    if (!customizationRequest.trim() || !itinerary || !formData) return

    setIsCustomizing(true)
    try {
      const response = await fetch("/api/customize-itinerary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          originalItinerary: itinerary,
          customizationRequest,
          tripDetails: {
            country: formData.country,
            durationDays: formData.durationDays,
            budgetRange: formData.budgetRange,
            groupType: formData.groupType,
          },
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to customize itinerary")
      }

      const result = await response.json()
      setItinerary(result.itinerary)
      setCustomizationRequest("")
    } catch (err) {
      console.error("Error customizing itinerary:", err)
    } finally {
      setIsCustomizing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="p-8 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Crafting Your Perfect Trip</h2>
            <p className="text-gray-600">
              Our AI is analyzing your preferences and creating a personalized itinerary...
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="p-8 text-center">
            <Alert className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <Button onClick={() => router.push("/generate")}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!formData || !itinerary) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/generate">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <Compass className="h-6 w-6 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">TravelCraft</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button size="sm">
              <Bookmark className="h-4 w-4 mr-2" />
              Save Trip
            </Button>
          </div>
        </div>
      </header>

      <main className="py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <Card className="mb-8 shadow-xl border-0">
            <CardHeader className="pb-6">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-3xl mb-2">{itinerary.title}</CardTitle>
                  <CardDescription className="text-lg">{itinerary.overview}</CardDescription>
                </div>
                <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                  {formData.durationDays} Days
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium">{formData.country}</div>
                    <div className="text-sm text-gray-600">Destination</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-emerald-600" />
                  <div>
                    <div className="font-medium capitalize">{formData.groupType}</div>
                    <div className="text-sm text-gray-600">Group Type</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-amber-600" />
                  <div>
                    <div className="font-medium">{itinerary.totalEstimatedCost} ₹</div>
                    <div className="text-sm text-gray-600">Total Cost</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium">{itinerary.bestTimeToVisit}</div>
                    <div className="text-sm text-gray-600">Best Time</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-xl">Your Selected Interests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {(formData.interests || []).map((interest) => (
                  <Badge key={interest} variant="outline">
                    {interest}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wand2 className="h-5 w-5 text-purple-600" />
                Customize Your Itinerary
              </CardTitle>
              <CardDescription>
                Want to make changes? Tell us what you'd like to adjust and our AI will update your itinerary.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g., 'Add more museums', 'Include vegetarian restaurants', 'Focus on outdoor activities'"
                  value={customizationRequest}
                  onChange={(e) => setCustomizationRequest(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  disabled={isCustomizing}
                />
                <Button
                  onClick={handleCustomization}
                  disabled={!customizationRequest.trim() || isCustomizing}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {isCustomizing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Customizing...
                    </>
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-4 w-4" />
                      Customize
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6 mb-8">
            <h2 className="text-2xl font-bold">Your Daily Itinerary</h2>
            {(itinerary.days || []).map((day, index) => (
              <Card key={day.day} className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {day.day}
                    </div>
                    {day.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Activities
                    </h4>
                    <div className="space-y-3">
                      {(day.activities || []).map((activity, actIndex) => (
                        <div key={actIndex} className="flex gap-4 p-3 bg-gray-50 rounded-lg">
                          <div className="text-sm font-medium text-blue-600 min-w-16">{activity.time}</div>
                          <div className="flex-1">
                            <div className="font-medium">{activity.activity}</div>
                            <div className="text-sm text-gray-600 mb-1">{activity.location}</div>
                            <div className="text-sm text-gray-700">{activity.description}</div>
                            {activity.estimatedCost && (
                              <div className="text-sm text-green-600 font-medium mt-1">{activity.estimatedCost}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-3">Recommended Meals</h4>
                    <div className="grid md:grid-cols-3 gap-3">
                      {(day.meals || []).map((meal, mealIndex) => (
                        <div key={mealIndex} className="p-3 border rounded-lg">
                          <div className="font-medium capitalize">{meal.type}</div>
                          <div className="text-sm text-gray-600">{meal.restaurant}</div>
                          <div className="text-sm text-gray-700">{meal.cuisine}</div>
                          <div className="text-sm text-green-600 font-medium">{meal.estimatedCost}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {day.accommodation && (
                    <div>
                      <h4 className="font-semibold mb-3">Accommodation</h4>
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <div className="font-medium">{day.accommodation.name}</div>
                        <div className="text-sm text-gray-600">
                          {day.accommodation.type} • {day.accommodation.location}
                        </div>
                        <div className="text-sm text-green-600 font-medium">{day.accommodation.estimatedCost}</div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Travel Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {(itinerary.tips || []).map((tip, index) => (
                    <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Packing List</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {(itinerary.packingList || []).map((item, index) => (
                    <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full mt-2 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card className="text-center">
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold mb-4">Love this itinerary?</h3>
              <p className="text-gray-600 mb-6">Book your entire trip with our integrated booking system</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="px-8">
                      Book This Trip
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Book Your Perfect Trip</DialogTitle>
                      <DialogDescription>
                        Complete your booking for this amazing {formData.durationDays}-day trip to {formData.country}
                      </DialogDescription>
                    </DialogHeader>
                    <BookingForm
                      tripData={{
                        title: itinerary.title,
                        country: formData.country,
                        durationDays: formData.durationDays,
                        totalEstimatedCost: itinerary.totalEstimatedCost,
                        itinerary: itinerary,
                      }}
                      onSuccess={() => {
                        setIsBookingDialogOpen(false)
                        router.push("/dashboard?booking=success")
                      }}
                    />
                  </DialogContent>
                </Dialog>
                <Button size="lg" variant="outline" className="px-8 bg-transparent">
                  Save for Later
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
