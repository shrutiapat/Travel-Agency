# Travel Agency Platform

A modern travel agency platform with AI-powered trip itineraries and booking capabilities.

## Features

- **AI-Powered Itineraries**: Generate personalized trip plans based on:
  - Country/destination
  - Travel style (adventure, luxury, budget, cultural, etc.)
  - Interests (food, history, nature, nightlife, etc.)
  - Group type (solo, couple, family, friends)
  - Budget range

- **Admin Dashboard**: Manage bookings, customers, and itineraries
- **Public Site**: Browse and book travel packages
- **Booking System**: Easy trip booking and payment processing

## Tech Stack

- **Frontend**: React with TypeScript
- **Backend**: Node.js with Express
- **Database**: MongoDB
- **AI Integration**: OpenAI API for itinerary generation
- **Authentication**: JWT tokens
- **Payment**: Stripe integration

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- OpenAI API key (optional - will use mock data if not provided)

### Quick Setup

1. **Install all dependencies:**
   ```bash
   npm run setup
   ```

2. **Configure environment variables:**
   ```bash
   # Copy the example file
   cp server/.env.example server/.env
   
   # Edit server/.env with your values:
   # - MongoDB connection string
   # - JWT secret key
   # - OpenAI API key (optional)
   ```

3. **Start the development servers:**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on http://localhost:5000
   - Frontend client on http://localhost:3000

### Environment Variables

Create `server/.env` with these variables:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/travel-agency
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
OPENAI_API_KEY=your_openai_api_key_here  # Optional
STRIPE_SECRET_KEY=your_stripe_secret_key_here  # Optional
```

### Default Admin User

To create an admin user, register normally and then update the user role in MongoDB:

```javascript
// In MongoDB shell or compass
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

## Project Structure

```
├── client/          # React frontend
├── server/          # Node.js backend
├── shared/          # Shared types and utilities
└── docs/           # Documentation
```