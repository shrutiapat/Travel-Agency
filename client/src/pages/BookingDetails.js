import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { Calendar, MapPin, Users, DollarSign, CheckCircle, Clock, XCircle } from 'lucide-react';

const BookingDetails = () => {
  const { id } = useParams();
  
  const { data: booking, isLoading, error } = useQuery(
    ['booking', id],
    () => axios.get(`/api/bookings/${id}`).then(res => res.data)
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading booking details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Booking Not Found</h1>
          <p className="text-gray-600">The requested booking could not be found.</p>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmation</h1>
        <p className="text-gray-600">Booking ID: {booking._id}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Booking Status */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Booking Status</h2>
              <div className="flex items-center space-x-2">
                {getStatusIcon(booking.status)}
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                  {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </span>
              </div>
            </div>
            
            {booking.status === 'pending' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800">
                  Your booking is pending confirmation. We'll send you an email once it's confirmed.
                </p>
              </div>
            )}
            
            {booking.status === 'confirmed' && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800">
                  Great! Your booking is confirmed. Check your email for detailed information.
                </p>
              </div>
            )}
          </div>

          {/* Trip Details */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Trip Details</h2>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <div className="font-medium">{booking.itinerary?.title}</div>
                  <div className="text-gray-600">{booking.itinerary?.destination?.country}</div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Calendar className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <div className="font-medium">Travel Dates</div>
                  <div className="text-gray-600">
                    {new Date(booking.travelDates.startDate).toLocaleDateString()} - {' '}
                    {new Date(booking.travelDates.endDate).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Users className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <div className="font-medium">Travelers</div>
                  <div className="text-gray-600">
                    {booking.travelers.adults} Adult{booking.travelers.adults > 1 ? 's' : ''}
                    {booking.travelers.children > 0 && `, ${booking.travelers.children} Child${booking.travelers.children > 1 ? 'ren' : ''}`}
                    {booking.travelers.infants > 0 && `, ${booking.travelers.infants} Infant${booking.travelers.infants > 1 ? 's' : ''}`}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Contact Information</h2>
            
            <div className="space-y-2">
              <div>
                <span className="font-medium">Name:</span> {booking.contactInfo.name}
              </div>
              <div>
                <span className="font-medium">Email:</span> {booking.contactInfo.email}
              </div>
              <div>
                <span className="font-medium">Phone:</span> {booking.contactInfo.phone}
              </div>
            </div>

            {booking.specialRequests && (
              <div className="mt-4">
                <div className="font-medium mb-2">Special Requests:</div>
                <div className="text-gray-600 bg-gray-50 p-3 rounded-lg">
                  {booking.specialRequests}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pricing Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <h3 className="text-xl font-semibold mb-4">Pricing Summary</h3>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span>Base Price</span>
                <span>${booking.pricing.basePrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxes</span>
                <span>${booking.pricing.taxes.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Booking Fees</span>
                <span>${booking.pricing.fees.toFixed(2)}</span>
              </div>
              <div className="border-t pt-3 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${booking.pricing.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Payment Status:</span>
                <span className={`font-medium ${
                  booking.payment.status === 'paid' ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {booking.payment.status.charAt(0).toUpperCase() + booking.payment.status.slice(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Booking Date:</span>
                <span>{new Date(booking.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {booking.payment.status === 'pending' && (
              <button className="btn-primary w-full mt-4">
                Complete Payment
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetails;