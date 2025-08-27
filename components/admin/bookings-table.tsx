"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Eye, Filter, Search } from "lucide-react"
import type { Booking } from "@/lib/types/database"

interface BookingsTableProps {
  bookings: (Booking & {
    trip?: { title: string; country: string; duration_days: number }
    user?: { first_name: string; last_name: string; email: string }
  })[]
}

export function BookingsTable({ bookings: initialBookings }: BookingsTableProps) {
  const [bookings, setBookings] = useState(initialBookings)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selectedBooking, setSelectedBooking] = useState<(typeof bookings)[0] | null>(null)

  const supabase = createClient()

  const updateBookingStatus = async (bookingId: string, newStatus: string) => {
    const { error } = await supabase.from("bookings").update({ status: newStatus }).eq("id", bookingId)

    if (!error) {
      setBookings((prev) =>
        prev.map((booking) => (booking.id === bookingId ? { ...booking, status: newStatus as any } : booking)),
      )
    }
  }

  // Filter bookings
  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.contact_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.trip?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.trip?.country.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || booking.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "default"
      case "pending":
        return "secondary"
      case "cancelled":
        return "destructive"
      case "completed":
        return "outline"
      default:
        return "secondary"
    }
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search bookings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Trip</TableHead>
              <TableHead>Dates</TableHead>
              <TableHead>Travelers</TableHead>
              <TableHead>Total Cost</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBookings.length > 0 ? (
              filteredBookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{booking.contact_email}</div>
                      {booking.user && (
                        <div className="text-sm text-gray-600">
                          {booking.user.first_name} {booking.user.last_name}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{booking.trip?.title || "Unknown Trip"}</div>
                      <div className="text-sm text-gray-600">
                        {booking.trip?.country} • {booking.trip?.duration_days} days
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{new Date(booking.booking_date).toLocaleDateString()}</div>
                      <div className="text-gray-600">to {new Date(booking.end_date).toLocaleDateString()}</div>
                    </div>
                  </TableCell>
                  <TableCell>{booking.travelers_count}</TableCell>
                  <TableCell className="font-medium">₹{booking.total_cost.toLocaleString()}</TableCell>
                  <TableCell>
                    <Select value={booking.status} onValueChange={(value) => updateBookingStatus(booking.id, value)}>
                      <SelectTrigger className="w-32">
                        <Badge variant={getStatusColor(booking.status)} className="capitalize">
                          {booking.status}
                        </Badge>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => setSelectedBooking(booking)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Booking Details</DialogTitle>
                          <DialogDescription>
                            Complete information for booking #{booking.id.slice(0, 8)}
                          </DialogDescription>
                        </DialogHeader>
                        {selectedBooking && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <Card>
                                <CardHeader className="pb-3">
                                  <CardTitle className="text-sm">Customer Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                  <div>
                                    <span className="text-sm font-medium">Email:</span>
                                    <p className="text-sm text-gray-600">{selectedBooking.contact_email}</p>
                                  </div>
                                  {selectedBooking.contact_phone && (
                                    <div>
                                      <span className="text-sm font-medium">Phone:</span>
                                      <p className="text-sm text-gray-600">{selectedBooking.contact_phone}</p>
                                    </div>
                                  )}
                                  <div>
                                    <span className="text-sm font-medium">Travelers:</span>
                                    <p className="text-sm text-gray-600">{selectedBooking.travelers_count}</p>
                                  </div>
                                </CardContent>
                              </Card>

                              <Card>
                                <CardHeader className="pb-3">
                                  <CardTitle className="text-sm">Trip Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                  <div>
                                    <span className="text-sm font-medium">Trip:</span>
                                    <p className="text-sm text-gray-600">{selectedBooking.trip?.title}</p>
                                  </div>
                                  <div>
                                    <span className="text-sm font-medium">Destination:</span>
                                    <p className="text-sm text-gray-600">{selectedBooking.trip?.country}</p>
                                  </div>
                                  <div>
                                    <span className="text-sm font-medium">Duration:</span>
                                    <p className="text-sm text-gray-600">{selectedBooking.trip?.duration_days} days</p>
                                  </div>
                                </CardContent>
                              </Card>
                            </div>

                            <Card>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-sm">Booking Details</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-2">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <span className="text-sm font-medium">Start Date:</span>
                                    <p className="text-sm text-gray-600">
                                      {new Date(selectedBooking.booking_date).toLocaleDateString()}
                                    </p>
                                  </div>
                                  <div>
                                    <span className="text-sm font-medium">End Date:</span>
                                    <p className="text-sm text-gray-600">
                                      {new Date(selectedBooking.end_date).toLocaleDateString()}
                                    </p>
                                  </div>
                                  <div>
                                    <span className="text-sm font-medium">Total Cost:</span>
                                    <p className="text-sm text-gray-600 font-medium">
                                      ₹{selectedBooking.total_cost.toLocaleString()}
                                    </p>
                                  </div>
                                  <div>
                                    <span className="text-sm font-medium">Status:</span>
                                    <Badge variant={getStatusColor(selectedBooking.status)} className="capitalize">
                                      {selectedBooking.status}
                                    </Badge>
                                  </div>
                                </div>
                                {selectedBooking.special_requests && (
                                  <div>
                                    <span className="text-sm font-medium">Special Requests:</span>
                                    <p className="text-sm text-gray-600">{selectedBooking.special_requests}</p>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                  No bookings found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
