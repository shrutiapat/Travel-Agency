const mongoose = require('mongoose');

const itinerarySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  destination: {
    country: { type: String, required: true },
    cities: [String]
  },
  duration: {
    type: Number,
    required: true // days
  },
  travelStyle: {
    type: String,
    required: true,
    enum: ['adventure', 'luxury', 'budget', 'cultural', 'relaxation', 'family', 'romantic']
  },
  interests: [{
    type: String,
    enum: ['food', 'history', 'nature', 'nightlife', 'shopping', 'art', 'sports', 'wellness']
  }],
  groupType: {
    type: String,
    required: true,
    enum: ['solo', 'couple', 'family', 'friends', 'group']
  },
  budget: {
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    currency: { type: String, default: 'USD' }
  },
  itinerary: [{
    day: Number,
    activities: [{
      time: String,
      activity: String,
      location: String,
      description: String,
      estimatedCost: Number
    }],
    accommodation: {
      name: String,
      type: String,
      cost: Number
    },
    meals: [{
      type: String, // breakfast, lunch, dinner
      restaurant: String,
      cost: Number
    }]
  }],
  totalEstimatedCost: Number,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  bookings: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Itinerary', itinerarySchema);