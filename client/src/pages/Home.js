import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { MapPin, Clock, DollarSign, Users } from 'lucide-react';

const Home = () => {
  const { data: itineraries, isLoading } = useQuery(
    'publicItineraries',
    () => axios.get('/api/itineraries/public?limit=6').then(res => res.data)
  );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              AI-Powered Travel Planning
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              Generate personalized trip itineraries based on your preferences, interests, and budget. 
              Book your dream vacation with ease.
            </p>
            <Link 
              to="/generate" 
              className="inline-block bg-white text-primary-600 font-bold py-3 px-8 rounded-lg text-lg hover:bg-gray-100 transition-colors"
            >
              Start Planning Your Trip
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose TravelAI?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our AI-powered platform creates personalized travel experiences tailored to your unique preferences.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Smart Destinations</h3>
              <p className="text-gray-600">AI recommends the best places based on your interests and travel style.</p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Optimized Itineraries</h3>
              <p className="text-gray-600">Perfectly timed schedules that maximize your travel experience.</p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Budget-Friendly</h3>
              <p className="text-gray-600">Plans that fit your budget without compromising on quality.</p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Group-Friendly</h3>
              <p className="text-gray-600">Perfect for solo travelers, couples, families, or groups of friends.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Itineraries */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Featured Itineraries
            </h2>
            <p className="text-lg text-gray-600">
              Discover amazing trips created by our AI for travelers like you.
            </p>
          </div>

          {isLoading ? (
            <div className="text-center">Loading...</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {itineraries?.itineraries?.map((itinerary) => (
                <div key={itinerary._id} className="card hover:shadow-lg transition-shadow">
                  <h3 className="text-xl font-semibold mb-2">{itinerary.title}</h3>
                  <p className="text-gray-600 mb-4">
                    {itinerary.destination.country} • {itinerary.duration} days
                  </p>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm bg-primary-100 text-primary-800 px-2 py-1 rounded">
                      {itinerary.travelStyle}
                    </span>
                    <span className="text-lg font-bold text-primary-600">
                      ${itinerary.totalEstimatedCost}
                    </span>
                  </div>
                  <Link 
                    to={`/itinerary/${itinerary._id}`}
                    className="btn-primary w-full text-center"
                  >
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;