// Database type definitions for the travel platform
export interface Profile {
  id: string
  first_name: string | null
  last_name: string | null
  email: string | null
  phone: string | null
  created_at: string
  updated_at: string
}

export interface Trip {
  id: string
  title: string
  description: string | null
  country: string
  travel_style: string
  interests: string[]
  group_type: string
  budget_range: string
  duration_days: number
  itinerary: any // JSON object containing the AI-generated itinerary
  estimated_cost: number | null
  created_by: string
  is_public: boolean
  created_at: string
  updated_at: string
}

export interface Booking {
  id: string
  trip_id: string
  user_id: string
  status: "pending" | "confirmed" | "cancelled" | "completed"
  booking_date: string
  end_date: string
  travelers_count: number
  total_cost: number
  special_requests: string | null
  contact_email: string
  contact_phone: string | null
  created_at: string
  updated_at: string
  // Relations
  trip?: Trip
  user?: Profile
}

export interface AdminUser {
  id: string
  role: "admin" | "super_admin"
  permissions: string[]
  created_at: string
}

// Form types for trip generation
export interface TripGenerationForm {
  country: string
  travelStyle: string
  interests: string[]
  groupType: string
  budgetRange: string
  durationDays: number
  additionalRequests?: string
}

// Booking form types
export interface BookingForm {
  tripId: string
  bookingDate: string
  endDate: string
  travelersCount: number
  specialRequests?: string
  contactEmail: string
  contactPhone?: string
}
