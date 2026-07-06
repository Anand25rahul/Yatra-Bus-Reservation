const express = require('express');
const router  = express.Router();
const Bus     = require('../models/Bus');
const Admin   = require('../models/Admin');
const { success, error } = require('../utils/response');
const { authMiddleware, adminOnly } = require('../middleware/authMiddleware');

// ── PUBLIC — anyone can search / view buses ───────────────────────────────────

// GET /api/buses — All buses or search
router.get('/', async (req, res) => {
  try {
    const { from, to, dateOfDeparture } = req.query;
    const filter = {};
    if (from) filter.from = { $regex: from, $options: 'i' };
    if (to)   filter.to   = { $regex: to,   $options: 'i' };
    
    if (dateOfDeparture) {
      filter.$or = [
        { dateOfDeparture: dateOfDeparture },
        { dateOfDeparture: 'Daily' }
      ];
    }

    const buses = await Bus.find(filter).sort({ dateOfDeparture: 1 });
    return success(res, 'Buses found', buses);
  } catch (err) { return error(res, err.message, 500); }
});

// GET /api/buses/find — Search alternate
router.get('/find', async (req, res) => {
  try {
    const { from, to, dateOfDeparture } = req.query;
    const buses = await Bus.find({
      from: { $regex: from || '', $options: 'i' },
      to:   { $regex: to   || '', $options: 'i' },
      ...(dateOfDeparture && {
        $or: [
          { dateOfDeparture: dateOfDeparture },
          { dateOfDeparture: 'Daily' }
        ]
      })
    });
    return success(res, 'Buses found', buses);
  } catch (err) { return error(res, err.message, 500); }
});

// GET /api/buses/find/:admin_id — Admin's buses (public read)
router.get('/find/:admin_id', async (req, res) => {
  try {
    const buses = await Bus.find({ admin_id: req.params.admin_id }).sort({ createdAt: -1 });
    return success(res, 'Buses found', buses);
  } catch (err) { return error(res, err.message, 500); }
});

// GET /api/buses/:id — Single bus
router.get('/:id', async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id).populate('admin_id', 'upiId travels_name');
    if (!bus) return error(res, 'Bus not found', 404);
    return success(res, 'Bus found', bus);
  } catch (err) { return error(res, err.message, 500); }
});

// ── PROTECTED — only authenticated admins can add/edit/delete ─────────────────

// POST /api/buses/:admin_id — Add Bus
router.post('/:admin_id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.admin_id);
    if (!admin) return error(res, 'Admin not found', 404);

    const {
      name, scheduleType, dateOfDeparture, startDate, endDate, busNumber, from, to, numberOfSeats, costPerSeat,
      acSleeperPrice, nonAcSleeperPrice, acSeaterPrice, nonAcSeaterPrice, gstPercentage
    } = req.body;

    if (!name || !busNumber || !from || !to || !numberOfSeats)
      return error(res, 'Name, bus number, route, and seats are required', 400);

    const baseBusData = {
      name,
      busNumber,
      from,
      to,
      numberOfSeats:  parseInt(numberOfSeats),
      availableSeats: parseInt(numberOfSeats),
      costPerSeat:    costPerSeat ? parseFloat(costPerSeat) : 0,
      acSleeperPrice:    acSleeperPrice ? parseFloat(acSleeperPrice) : 0,
      nonAcSleeperPrice: nonAcSleeperPrice ? parseFloat(nonAcSleeperPrice) : 0,
      acSeaterPrice:     acSeaterPrice ? parseFloat(acSeaterPrice) : 0,
      nonAcSeaterPrice:  nonAcSeaterPrice ? parseFloat(nonAcSeaterPrice) : 0,
      gstPercentage:     gstPercentage ? parseInt(gstPercentage) : 5,
      admin_id:       req.params.admin_id
    };

    if (scheduleType === 'daily') {
      if (!startDate || !endDate) {
        return error(res, 'Start date and End date are required for daily scheduling', 400);
      }
      
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
        return error(res, 'Invalid date range provided', 400);
      }

      const createdBuses = [];
      let currentDate = new Date(start);
      
      while (currentDate <= end) {
        // Adjust timezone offset to ensure exact local date format is saved
        const localYear = currentDate.getFullYear();
        const localMonth = String(currentDate.getMonth() + 1).padStart(2, '0');
        const localDay = String(currentDate.getDate()).padStart(2, '0');
        const dateStr = `${localYear}-${localMonth}-${localDay}`;

        try {
          const newBus = await Bus.create({
            ...baseBusData,
            dateOfDeparture: dateStr
          });
          createdBuses.push(newBus);
        } catch (dbErr) {
          // If duplicate key error (bus already exists for this date), skip it silently
          if (dbErr.code !== 11000) {
            throw dbErr;
          }
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      return success(res, `${createdBuses.length} daily buses scheduled successfully`, createdBuses, 201);
    } else {
      // Specific date scheduling (default)
      const depDate = dateOfDeparture || 'Daily';
      const newBus = await Bus.create({
        ...baseBusData,
        dateOfDeparture: depDate
      });
      return success(res, 'Bus scheduled successfully', newBus, 201);
    }
  } catch (err) { return error(res, err.message, 500); }
});

// PUT /api/buses/:id — Update Bus
router.put('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const {
      name, dateOfDeparture, busNumber, from, to, numberOfSeats, costPerSeat,
      acSleeperPrice, nonAcSleeperPrice, acSeaterPrice, nonAcSeaterPrice, gstPercentage
    } = req.body;

    const update = { name, dateOfDeparture, busNumber, from, to };
    if (numberOfSeats) { update.numberOfSeats = parseInt(numberOfSeats); update.availableSeats = parseInt(numberOfSeats); }
    if (costPerSeat !== undefined) update.costPerSeat = parseFloat(costPerSeat);
    if (acSleeperPrice !== undefined) update.acSleeperPrice = parseFloat(acSleeperPrice);
    if (nonAcSleeperPrice !== undefined) update.nonAcSleeperPrice = parseFloat(nonAcSleeperPrice);
    if (acSeaterPrice !== undefined) update.acSeaterPrice = parseFloat(acSeaterPrice);
    if (nonAcSeaterPrice !== undefined) update.nonAcSeaterPrice = parseFloat(nonAcSeaterPrice);
    if (gstPercentage !== undefined) update.gstPercentage = parseInt(gstPercentage);

    const bus = await Bus.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!bus) return error(res, 'Bus not found', 404);
    return success(res, 'Bus updated', bus);
  } catch (err) { return error(res, err.message, 500); }
});

// DELETE /api/buses/:id
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const bus = await Bus.findByIdAndDelete(req.params.id);
    if (!bus) return error(res, 'Bus not found', 404);
    return success(res, 'Bus deleted');
  } catch (err) { return error(res, err.message, 500); }
});

module.exports = router;
