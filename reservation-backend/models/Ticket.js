const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema({
  dateOfBooking:       { type: String, required: true },
  cost:                { type: Number, default: 0 },
  status:              { type: String, enum: ['BOOKED', 'CANCELLED', 'PENDING'], default: 'BOOKED' },
  numberOfSeatsBooked: { type: Number, required: true, min: 1 },
  bus_id:              { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true },
  user_id:             { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Ticket', TicketSchema);
