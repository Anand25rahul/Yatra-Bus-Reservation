const mongoose = require('mongoose');

const BusSchema = new mongoose.Schema({
  name:             { type: String, required: true, trim: true },
  busNumber:        { type: String, required: true, trim: true },
  from:             { type: String, required: true, trim: true },
  to:               { type: String, required: true, trim: true },
  dateOfDeparture:  { type: String, required: true },   // stored as "YYYY-MM-DD"
  numberOfSeats:    { type: Number, required: true, min: 1 },
  availableSeats:   { type: Number, required: true, min: 0 },
  costPerSeat:      { type: Number, default: 0 }, // base price
  acSleeperPrice:    { type: Number, default: 0 },
  nonAcSleeperPrice: { type: Number, default: 0 },
  acSeaterPrice:     { type: Number, default: 0 },
  nonAcSeaterPrice:  { type: Number, default: 0 },
  gstPercentage:     { type: Number, default: 5 },
  admin_id:         { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
}, { timestamps: true });

// Make bus number unique per date of departure
BusSchema.index({ busNumber: 1, dateOfDeparture: 1 }, { unique: true });

const BusModel = mongoose.model('Bus', BusSchema);

// Safely drop old index if it exists in MongoDB
BusModel.collection.dropIndex('busNumber_1').catch(() => {});

module.exports = BusModel;
