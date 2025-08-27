import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { MapPin, Clock, DollarSign, Users, Calendar } from 'lucide-react';

const ItineraryDetails = () => {
  const { id } = useParams();
  
  const { data: itinerary, isLoading, error } = useQuery(
    ['itinerary', id],
    () => axios.get(`/api/itineraries/${id}`).then(res => res.data)
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading itinerary...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading Itinerary</h1>
          <p className="text-gray-600">The itinerary could not be found or loaded.</p>
          <Link to="/" className="btn-primary mt-4 inline-block">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{itinerary.title}</h1>
        
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center text-gray-600">
            <MapPin className="h-5 w-5 mr-2" />
            <span>{itinerary.destination.country}</span>
          </div>
          <div className="flex items-center text-gray-600">
            <Clock className="h-5 w-5 mr-2" />
            <span>{itinerary.duration} days</span>
          </div>
          <div className="flex items-center text-gray-600">
            <Users className="h-5 w-5 mr-2" />
            <span className="capitalize">{itinerary.groupType}</span>
          </div>
          <div className="flex items-center text-gray-600">
            <DollarSign className="h-5 w-5 mr-2" />
            <span>${itinerary.totalEstimatedCost} total</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <span className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm font-medium capitalize">
            {itinerary.travelStyle}
          </span>
          {itinerary.interests.map(interest => (
            <span key={interest} className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm capitalize">
              {interest}
            </span>
          ))}
        </div>

        <div className="flex gap-4">
          <Link 
            to={`/book/${itinerary._id}`}
            className="btn-primary"
          >
            Book This Trip
          </Link>
          <button className="btn-secondary">
            Save for Later
          </button>
        </div>
      </div>

      {/* Itinerary Details */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Day-by-Day Itinerary</h2>
          
          <div className="space-y-6">
            {itinerary.itinerary.map((day, index) => (
              <div key={index} className="card">
                <div className="flex items-center mb-4">
                  <div className="bg-primary-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold mr-3">
                    {day.day}
                  </div>
                  <h3 className="text-xl font-semibold">Day {day.day}</h3>
                </div>

                {/* Activities */}
                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">Activities</h4>
                  <div className="space-y-2">
                    {day.activities.map((activity, actIndex) => (
                      <div key={actIndex} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm font-medium text-primary-600 min-w-[60px]">
                          {activity.time}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">{activity.activity}</div>
                          <div className="text-sm text-gray-600">{activity.location}</div>
                          <div className="text-sm text-gray-500 mt-1">{activity.description}</div>
                          {activity.estimatedCost && (
                            <div className="text-sm text-green-600 mt-1">
                              Cost: ${activity.estimatedCost}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Accommodation */}
                {day.accommodation && (
                  <div className="mb-4">
                    <h4 className="font-medium text-gray-900 mb-2">Accommodation</h4>
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="font-medium">{day.accommodation.name}</div>
                      <div className="text-sm text-gray-600">{day.accommodation.type}</div>
                      <div className="text-sm text-green-600">Cost: ${day.accommodation.cost}</div>
                    </div>
                  </div>
                )}

                {/* Meals */}
                {day.meals && day.meals.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Meals</h4>
                    <div className="grid md:grid-cols-3 gap-2">
                      {day.meals.map((meal, mealIndex) => (
                        <div key={mealIndex} className="p-2 bg-yellow-50 rounded">
                          <div className="text-sm font-medium capitalize">{meal.type}</div>
                          <div className="text-sm text-gray-600">{meal.restaurant}</div>
                          <div className="text-sm text-green-600">${meal.cost}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Trip Summary</h3>
            
            <div className="space-y-4">
              <div>
                <div className="text-sm text-gray-600">Destination</div>
                <div className="font-medium">{itinerary.destination.country}</div>
                {itinerary.destination.cities && (
                  <div className="text-sm text-gray-500">
                    Cities: {itinerary.destination.cities.join(', ')}
                  </div>
                )}
              </div>

              <div>
                <div className="text-sm text-gray-600">Duration</div>
                <div className="font-medium">{itinerary.duration} days</div>
              </div>

              <div>
                <div className="text-sm text-gray-600">Travel Style</div>
                <div className="font-medium capitalize">{itinerary.travelStyle}</div>
              </div>

              <div>
                <div className="text-sm text-gray-600">Group Type</div>
                <div className="font-medium capitalize">{itinerary.groupType}</div>
              </div>

              <div>
                <div className="text-sm text-gray-600">Budget Range</div>
                <div className="font-medium">
                  ${itinerary.budget.min} - ${itinerary.budget.max} per person
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="text-sm text-gray-600">Total Estimated Cost</div>
                <div className="text-2xl font-bold text-primary-600">
                  ${itinerary.totalEstimatedCost}
                </div>
                <div className="text-sm text-gray-500">per person</div>
              </div>
            </div>

            <Link 
              to={`/book/${itinerary._id}`}
              className="btn-primary w-full mt-6"
            >
              Book This Trip
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItineraryDetails;