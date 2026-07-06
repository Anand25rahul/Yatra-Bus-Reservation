const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  username:     { type: String, required: true, unique: true, lowercase: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:     { type: String, required: true },

  phone:        { type: String, required: true },
  gst_number:   { type: String, required: true },
  travels_name: { type: String, required: true },
  role:         { type: String, enum: ['admin'], default: 'admin' },
  status:       { type: String, enum: ['active', 'inactive'], default: 'inactive' },
  token:        { type: String, default: null },
  otp:          { type: String, default: null },
  otp_expiry:   { type: Date, default: null },
  upiId:        { type: String, default: '7277772254@pthdfc' },


}, { timestamps: true });

module.exports = mongoose.model('Admin', AdminSchema);
