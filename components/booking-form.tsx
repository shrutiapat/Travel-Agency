"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Calendar, Users, Phone, Mail, MessageSquare, Loader2 } from "lucide-react"

interface BookingFormProps {
  tripData: {
    title: string
    country: string
    durationDays: number
    totalEstimatedCost: string
    itinerary: any
  }
  onSuccess?: () => void
}

export function BookingForm({ tripData, onSuccess }: BookingFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    bookingDate: "",
    endDate: "",
    travelersCount: 1,
    specialRequests: "",
    contactEmail: "",
    contactPhone: "",
  })

  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      // Check if user is authenticated
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()
      if (authError || !user) {
        // Redirect to login with current page as redirect
        const currentUrl = window.location.pathname + window.location.search
        router.push(`/auth/login?redirect=${encodeURIComponent(currentUrl)}`)
        return
      }

      // First, save the trip to database
      const { data: tripRecord, error: tripError } = await supabase
        .from("trips")
        .insert({
          title: tripData.title,
          description: `${tripData.durationDays}-day trip to ${tripData.country}`,
          country: tripData.country,
          travel_style: "custom", // Default since we don't have this from generated trip
          interests: [], // Default since we don't have this from generated trip
          group_type: "custom", // Default since we don't have this from generated trip
          budget_range: "mid-range", // Default since we don't have this from generated trip
          duration_days: tripData.durationDays,
          itinerary: tripData.itinerary,
          estimated_cost: Number.parseFloat(tripData.totalEstimatedCost.replace(/[^0-9.-]+/g, "")),
          created_by: user.id,
          is_public: false,
        })
        .select()
        .single()

      if (tripError) throw tripError

      // Calculate total cost based on travelers
      const baseCost = Number.parseFloat(tripData.totalEstimatedCost.replace(/[^0-9.-]+/g, ""))
      const totalCost = baseCost * formData.travelersCount

      // Create the booking
      const { error: bookingError } = await supabase.from("bookings").insert({
        trip_id: tripRecord.id,
        user_id: user.id,
        booking_date: formData.bookingDate,
        end_date: formData.endDate,
        travelers_count: formData.travelersCount,
        total_cost: totalCost,
        special_requests: formData.specialRequests || null,
        contact_email: formData.contactEmail,
        contact_phone: formData.contactPhone || null,
        status: "pending",
      })

      if (bookingError) throw bookingError

      // Success - redirect to dashboard
      if (onSuccess) {
        onSuccess()
      } else {
        router.push("/dashboard?booking=success")
      }
    } catch (error: unknown) {
      console.error("Booking error:", error)
      setError(error instanceof Error ? error.message : "Failed to create booking")
    } finally {
      setIsLoading(false)
    }
  }

  // Calculate end date based on start date and duration
  const handleStartDateChange = (date: string) => {
    setFormData((prev) => ({ ...prev, bookingDate: date }))
    if (date) {
      const startDate = new Date(date)
      const endDate = new Date(startDate)
      endDate.setDate(startDate.getDate() + tripData.durationDays - 1)
      setFormData((prev) => ({ ...prev, endDate: endDate.toISOString().split("T")[0] }))
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-600" />
          Book Your Trip
        </CardTitle>
        <CardDescription>Complete the form below to book "{tripData.title}"</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Trip Summary */}
          <div className="p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Trip Summary</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-700">Destination:</span>
                <p className="font-medium">{tripData.country}</p>
              </div>
              <div>
                <span className="text-blue-700">Duration:</span>
                <p className="font-medium">{tripData.durationDays} days</p>
              </div>
              <div>
                <span className="text-blue-700">Estimated Cost:</span>
                <p className="font-medium">{tripData.totalEstimatedCost} per person</p>
              </div>
            </div>
          </div>

          {/* Travel Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                required
                value={formData.bookingDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input id="endDate" type="date" required value={formData.endDate} readOnly className="bg-gray-50" />
            </div>
          </div>

          {/* Number of Travelers */}
          <div className="space-y-2">
            <Label htmlFor="travelers" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Number of Travelers
            </Label>
            <Input
              id="travelers"
              type="number"
              min="1"
              max="20"
              required
              value={formData.travelersCount}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, travelersCount: Number.parseInt(e.target.value) || 1 }))
              }
            />
            {formData.travelersCount > 1 && (
              <p className="text-sm text-gray-600">
                Total estimated cost:{" "}
                {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
                  Number.parseFloat(tripData.totalEstimatedCost.replace(/[^0-9.-]+/g, "")) * formData.travelersCount,
                )}
              </p>
            )}
          </div>

          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Contact Email
              </Label>
              <Input
                id="email"
                type="email"
                required
                placeholder="your@email.com"
                value={formData.contactEmail}
                onChange={(e) => setFormData((prev) => ({ ...prev, contactEmail: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Phone Number (Optional)
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 123-4567"
                value={formData.contactPhone}
                onChange={(e) => setFormData((prev) => ({ ...prev, contactPhone: e.target.value }))}
              />
            </div>
          </div>

          {/* Special Requests */}
          <div className="space-y-2">
            <Label htmlFor="requests" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Special Requests (Optional)
            </Label>
            <Textarea
              id="requests"
              placeholder="Any special dietary requirements, accessibility needs, or other requests..."
              value={formData.specialRequests}
              onChange={(e) => setFormData((prev) => ({ ...prev, specialRequests: e.target.value }))}
              className="min-h-20"
            />
          </div>

          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertDescription className="text-red-700">{error}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing Booking...
              </>
            ) : (
              "Book This Trip"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
