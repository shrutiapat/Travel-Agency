const express = require('express');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Itinerary = require('../models/Itinerary');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Create booking
router.post('/', auth, [
  body('itineraryId').isMongoId(),
  body('travelers.adults').isInt({ min: 1 }),
  body('travelDates.startDate').isISO8601(),
  body('travelDates.endDate').isISO8601(),
  body('contactInfo.name').notEmpty(),
  body('contactInfo.email').isEmail(),
  body('contactInfo.phone').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const itinerary = await Itinerary.findById(req.body.itineraryId);
    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }

    // Calculate pricing
    const basePrice = itinerary.totalEstimatedCost * req.body.travelers.adults;
    const taxes = basePrice * 0.1; // 10% tax
    const fees = 50; // booking fee
    const total = basePrice + taxes + fees;

    const booking = new Booking({
      user: req.user.userId,
      itinerary: req.body.itineraryId,
      travelers: req.body.travelers,
      travelDates: req.body.travelDates,
      contactInfo: req.body.contactInfo,
      specialRequests: req.body.specialRequests,
      pricing: {
        basePrice,
        taxes,
        fees,
        total
      }
    });

    await booking.save();

    res.status(201).json(booking);
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({ message: 'Failed to create booking' });
  }
});

// Get user bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.userId })
      .populate('itinerary')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get booking by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('itinerary')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns the booking or is admin
    if (booking.user._id.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;