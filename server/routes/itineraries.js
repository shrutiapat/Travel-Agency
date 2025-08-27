const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Itinerary = require('../models/Itinerary');
const aiService = require('../services/aiService');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Generate new itinerary
router.post('/generate', [
  body('country').notEmpty(),
  body('duration').isInt({ min: 1, max: 30 }),
  body('travelStyle').isIn(['adventure', 'luxury', 'budget', 'cultural', 'relaxation', 'family', 'romantic']),
  body('interests').isArray(),
  body('groupType').isIn(['solo', 'couple', 'family', 'friends', 'group']),
  body('budget.min').isNumeric(),
  body('budget.max').isNumeric()
], (req, res, next) => {
  // Make auth optional for itinerary generation
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    } catch (error) {
      // Continue without user if token is invalid
      req.user = null;
    }
  }
  next();
}, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const aiResponse = await aiService.generateItinerary(req.body);
    
    const itinerary = new Itinerary({
      ...aiResponse,
      travelStyle: req.body.travelStyle,
      interests: req.body.interests,
      groupType: req.body.groupType,
      budget: req.body.budget,
      duration: req.body.duration,
      createdBy: req.user?.userId || null
    });

    await itinerary.save();

    res.json(itinerary);
  } catch (error) {
    console.error('Generate itinerary error:', error);
    res.status(500).json({ message: 'Failed to generate itinerary' });
  }
});

// Get public itineraries
router.get('/public', async (req, res) => {
  try {
    const { page = 1, limit = 10, country, travelStyle } = req.query;
    
    const filter = { isPublic: true };
    if (country) filter['destination.country'] = new RegExp(country, 'i');
    if (travelStyle) filter.travelStyle = travelStyle;

    const itineraries = await Itinerary.find(filter)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Itinerary.countDocuments(filter);

    res.json({
      itineraries,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get itinerary by ID
router.get('/:id', async (req, res) => {
  try {
    const itinerary = await Itinerary.findById(req.params.id);
    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }

    res.json(itinerary);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Optimize itinerary (authenticated)
router.post('/:id/optimize', auth, [
  body('feedback').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const itinerary = await Itinerary.findById(req.params.id);
    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }

    const optimizedData = await aiService.optimizeItinerary(itinerary, req.body.feedback);
    
    // Create new optimized itinerary
    const optimizedItinerary = new Itinerary({
      ...optimizedData,
      travelStyle: itinerary.travelStyle,
      interests: itinerary.interests,
      groupType: itinerary.groupType,
      budget: itinerary.budget,
      duration: itinerary.duration,
      createdBy: req.user.userId
    });

    await optimizedItinerary.save();

    res.json(optimizedItinerary);
  } catch (error) {
    console.error('Optimize itinerary error:', error);
    res.status(500).json({ message: 'Failed to optimize itinerary' });
  }
});

module.exports = router;