import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const BookingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  
  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    defaultValues: {
      travelers: { adults: 1, children: 0, infants: 0 },
      contactInfo: {
        name: user?.name || '',
        email: user?.email || '',
        phone: ''
      }
    }
  });

  const { data: itinerary, isLoading } = useQuery(
    ['itinerary', id],
    () => axios.get(`/api/itineraries/${id}`).then(res => res.data)
  );

  const bookingMutation = useMutation(
    (data) => axios.post('/api/bookings', data),
    {
      onSuccess: (response) => {
        toast.success('Booking created successfully!');
        navigate(`/bookings/${response.data._id}`);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Booking failed');
      }
    }
  );

  const travelers = watch('travelers');
  const totalTravelers = travelers.adults + travelers.children;
  const estimatedTotal = itinerary ? itinerary.totalEstimatedCost * travelers.adults : 0;
  const taxes = estimatedTotal * 0.1;
  const fees = 50;
  const grandTotal = estimatedTotal + taxes + fees;

  const onSubmit = (data) => {
    if (!user) {
      toast.error('Please login to book a trip');
      navigate('/login');
      return;
    }

    const bookingData = {
      itineraryId: id,
      ...data
    };

    bookingMutation.mutate(bookingData);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Itinerary Not Found</h1>
          <p className="text-gray-600">The requested itinerary could not be found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Book Your Trip</h1>
        <p className="text-gray-600">{itinerary.title}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Travelers */}
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Travelers</h2>
              
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Adults (18+) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    {...register('travelers.adults', { 
                      required: 'At least 1 adult required',
                      min: { value: 1, message: 'At least 1 adult required' }
                    })}
                    className="input-field"
                  />
                  {errors.travelers?.adults && (
                    <p className="text-red-500 text-sm mt-1">{errors.travelers.adults.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Children (2-17)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    {...register('travelers.children')}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Infants (0-2)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    {...register('travelers.infants')}
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* Travel Dates */}
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Travel Dates</h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    {...register('travelDates.startDate', { required: 'Start date is required' })}
                    className="input-field"
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {errors.travelDates?.startDate && (
                    <p className="text-red-500 text-sm mt-1">{errors.travelDates.startDate.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date *
                  </label>
                  <input
                    type="date"
                    {...register('travelDates.endDate', { required: 'End date is required' })}
                    className="input-field"
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {errors.travelDates?.endDate && (
                    <p className="text-red-500 text-sm mt-1">{errors.travelDates.endDate.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Contact Information</h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    {...register('contactInfo.name', { required: 'Name is required' })}
                    className="input-field"
                  />
                  {errors.contactInfo?.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.contactInfo.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    {...register('contactInfo.email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    className="input-field"
                  />
                  {errors.contactInfo?.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.contactInfo.email.message}</p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  {...register('contactInfo.phone', { required: 'Phone number is required' })}
                  className="input-field"
                />
                {errors.contactInfo?.phone && (
                  <p className="text-red-500 text-sm mt-1">{errors.contactInfo.phone.message}</p>
                )}
              </div>
            </div>

            {/* Special Requests */}
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Special Requests</h2>
              <textarea
                {...register('specialRequests')}
                rows="4"
                className="input-field"
                placeholder="Any special requests, dietary restrictions, or accessibility needs..."
              />
            </div>

            <button
              type="submit"
              disabled={bookingMutation.isLoading}
              className="btn-primary w-full"
            >
              {bookingMutation.isLoading ? 'Processing...' : 'Confirm Booking'}
            </button>
          </form>
        </div>

        {/* Booking Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <h3 className="text-xl font-semibold mb-4">Booking Summary</h3>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span>Trip</span>
                <span className="font-medium">{itinerary.title}</span>
              </div>
              <div className="flex justify-between">
                <span>Duration</span>
                <span>{itinerary.duration} days</span>
              </div>
              <div className="flex justify-between">
                <span>Adults</span>
                <span>{travelers.adults}</span>
              </div>
              {travelers.children > 0 && (
                <div className="flex justify-between">
                  <span>Children</span>
                  <span>{travelers.children}</span>
                </div>
              )}
              {travelers.infants > 0 && (
                <div className="flex justify-between">
                  <span>Infants</span>
                  <span>{travelers.infants}</span>
                </div>
              )}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Base Price ({travelers.adults} adults)</span>
                <span>${estimatedTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxes & Fees</span>
                <span>${(taxes + fees).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> This is an estimated total. Final pricing may vary based on availability and specific dates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;