const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },

  phone:    { type: String, required: true },
  gender:   { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  age:      { type: Number, required: true, min: 1 },
  status:   { type: String, enum: ['active', 'inactive'], default: 'inactive' },
  token:    { type: String, default: null },
  otp:      { type: String, default: null },
  otp_expiry: { type: Date, default: null },

}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
