const express = require('express');
const router  = express.Router();
const Ticket  = require('../models/Ticket');
const Bus     = require('../models/Bus');
const User    = require('../models/User');
const { success, error } = require('../utils/response');
const { authMiddleware, adminOnly } = require('../middleware/authMiddleware');

// POST /api/tickets/:busId/:userId/:numberOfSeats — Book ticket (requires auth)
router.post('/:busId/:userId/:numberOfSeats', authMiddleware, async (req, res) => {
  try {
    const { busId, userId, numberOfSeats } = req.params;
    const seats = parseInt(numberOfSeats);

    const bus  = await Bus.findById(busId);
    if (!bus)  return error(res, 'Bus not found', 404);

    const user = await User.findById(userId);
    if (!user) return error(res, 'User not found', 404);

    if (bus.availableSeats < seats)
      return error(res, `Only ${bus.availableSeats} seats available`, 400);

    const { coach } = req.query;
    let pricePerSeat = bus.costPerSeat || 0;
    if (coach === 'AC Sleeper')      pricePerSeat = bus.acSleeperPrice || pricePerSeat;
    else if (coach === 'Non-AC Sleeper') pricePerSeat = bus.nonAcSleeperPrice || pricePerSeat;
    else if (coach === 'AC Seater')       pricePerSeat = bus.acSeaterPrice || pricePerSeat;
    else if (coach === 'Non-AC Seater')  pricePerSeat = bus.nonAcSeaterPrice || pricePerSeat;

    const baseFare = pricePerSeat * seats;
    const gstRate = bus.gstPercentage !== undefined ? bus.gstPercentage : 5;
    const cost = Math.round(baseFare + (baseFare * (gstRate / 100)));

    const today = new Date().toISOString().split('T')[0];

    const ticket = await Ticket.create({
      dateOfBooking: today, cost, status: 'BOOKED',
      numberOfSeatsBooked: seats, bus_id: busId, user_id: userId
    });

    await Bus.findByIdAndUpdate(busId, { $inc: { availableSeats: -seats } });

    return success(res, 'Ticket booked successfully', {
      id:                  ticket._id,
      dateOfBooking:       ticket.dateOfBooking,
      cost:                ticket.cost,
      status:              ticket.status,
      numberOfSeatsBooked: ticket.numberOfSeatsBooked,
      busName:             bus.name,
      busNumber:           bus.busNumber,
      from:                bus.from,
      to:                  bus.to,
      dateOfDeparture:     bus.dateOfDeparture,
      passengerName:       user.name
    }, 201);
  } catch (err) { return error(res, err.message, 500); }
});

// GET /api/tickets/user/:userId — User's tickets (requires auth)
router.get('/user/:userId', authMiddleware, async (req, res) => {
  try {
    let query = { user_id: req.params.userId };
    if (req.user.role === 'admin') {
      const myBuses = await Bus.find({ admin_id: req.user.id }).select('_id');
      const myBusIds = myBuses.map(b => b._id);
      query.bus_id = { $in: myBusIds };
    }

    const tickets = await Ticket.find(query)
      .populate('bus_id', 'name busNumber from to dateOfDeparture costPerSeat acSleeperPrice nonAcSleeperPrice acSeaterPrice nonAcSeaterPrice gstPercentage')
      .sort({ createdAt: -1 });

    const data = tickets.map(t => ({
      ...t.toObject(),
      bus:    t.bus_id,
      bus_id: t.bus_id?._id
    }));
    return success(res, 'Tickets fetched', data);
  } catch (err) { return error(res, err.message, 500); }
});

// GET /api/tickets/bus/:busId — Passengers on bus (admin only)
router.get('/bus/:busId', authMiddleware, adminOnly, async (req, res) => {
  try {
    const tickets = await Ticket.find({ bus_id: req.params.busId })
      .populate('user_id', 'name email phone')
      .sort({ createdAt: -1 });

    const data = tickets.map(t => ({
      ...t.toObject(),
      user:    t.user_id,
      user_id: t.user_id?._id
    }));
    return success(res, 'Tickets fetched', data);
  } catch (err) { return error(res, err.message, 500); }
});

module.exports = router;
