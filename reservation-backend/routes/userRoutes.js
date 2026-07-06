const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const User    = require('../models/User');
const Bus     = require('../models/Bus');
const Ticket  = require('../models/Ticket');
const { sendActivationEmail, sendForgotPasswordEmail } = require('../utils/mailer');
const { success, error } = require('../utils/response');
const { authMiddleware, userOnly, adminOnly } = require('../middleware/authMiddleware');


const sign = (user) => jwt.sign(
  { id: user._id, role: 'user', email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

// ── PUBLIC ROUTES ──────────────────────────────────────────────────────────────

// POST /api/users — Register User
router.post('/', async (req, res) => {
  try {
    const { name, email, password, phone, gender, age } = req.body;
    if (!name || !email || !password || !phone || !gender || !age)
      return error(res, 'All fields are required', 400);

    if (await User.findOne({ email }))
      return error(res, 'Email already registered', 409);

    const hashed = await bcrypt.hash(password, 10);
    const token  = uuidv4();
    const user   = await User.create({ name, email, password: hashed, phone, gender, age: parseInt(age), token, status: 'inactive' });

    sendActivationEmail(email, token, 'user').catch(console.error);
    return success(res, 'Registered! Check your email to activate.', _safe(user), 201);
  } catch (err) { return error(res, err.message, 500); }
});

// POST /api/users/verify-by-email — Login → returns JWT
router.post('/verify-by-email', async (req, res) => {
  try {
    const { email, password } = req.query;
    if (!email || !password) return error(res, 'Email and password required', 400);

    const user = await User.findOne({ email });
    if (!user) return error(res, 'User not found', 404);
    if (user.status !== 'active') return error(res, 'Account not activated. Check your email.', 403);

    const match = await bcrypt.compare(password, user.password);
    if (!match) return error(res, 'Invalid password', 401);

    const accessToken = sign(user);
    return success(res, 'Login successful', { ..._safe(user), token: accessToken });
  } catch (err) { return error(res, err.message, 500); }
});

// POST /api/users/verify-by-phone
router.post('/verify-by-phone', async (req, res) => {
  try {
    const { phone, password } = req.query;
    const user = await User.findOne({ phone });
    if (!user) return error(res, 'User not found', 404);
    if (user.status !== 'active') return error(res, 'Account not activated', 403);

    const match = await bcrypt.compare(password, user.password);
    if (!match) return error(res, 'Invalid password', 401);

    const accessToken = sign(user);
    return success(res, 'Login successful', { ..._safe(user), token: accessToken });
  } catch (err) { return error(res, err.message, 500); }
});

// GET /api/users/activate
router.get('/activate', async (req, res) => {
  try {
    const { email, token } = req.query;
    if (!email || !token) {
      return res.send('<div style="font-family:Arial,sans-serif;text-align:center;padding:40px;background:#0f0e17;color:#fff;min-height:100vh"><h2 style="color:#ef4444;">❌ Invalid Link</h2><p style="color:#9090b0;">Activation parameters are missing.</p></div>');
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.send('<div style="font-family:Arial,sans-serif;text-align:center;padding:40px;background:#0f0e17;color:#fff;min-height:100vh"><h2 style="color:#ef4444;">❌ Account Not Found</h2><p style="color:#9090b0;">No registered traveler account found with this email.</p></div>');
    }
    if (user.status === 'active') {
      return res.send(`<div style="font-family:Arial,sans-serif;text-align:center;padding:40px;background:#0f0e17;color:#fff;min-height:100vh"><h2 style="color:#6c63ff;">✅ Already Active</h2><p style="color:#9090b0;">Your traveler account is already active. You can <a href="${process.env.FRONTEND_URL}/login" style="color:#ff6584;text-decoration:none;font-weight:bold;">login here</a>.</p></div>`);
    }
    if (user.token !== token) {
      return res.send('<div style="font-family:Arial,sans-serif;text-align:center;padding:40px;background:#0f0e17;color:#fff;min-height:100vh"><h2 style="color:#ef4444;">❌ Invalid Token</h2><p style="color:#9090b0;">The activation link is invalid or has expired.</p></div>');
    }
    await User.findByIdAndUpdate(user._id, { status: 'active', token: null });
    return res.send(`<div style="font-family:Arial,sans-serif;text-align:center;padding:40px;background:#0f0e17;color:#fff;min-height:100vh"><h2 style="color:#6c63ff;">✅ Account Activated!</h2><p style="color:#9090b0;">Your account has been successfully activated. You can now <a href="${process.env.FRONTEND_URL}/login" style="color:#ff6584;text-decoration:none;font-weight:bold;">login here</a>.</p></div>`);
  } catch (err) { return res.send('<h2 style="color:red">Activation failed.</h2>'); }
});

// POST /api/users/forgot-password?email=
router.post('/forgot-password', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.query.email });
    if (!user) return error(res, 'User not found', 404);
    const token = uuidv4();
    await User.findByIdAndUpdate(user._id, { token });
    sendForgotPasswordEmail(user.email, token, 'user').catch(console.error);
    return success(res, 'Password reset email sent');
  } catch (err) { return error(res, err.message, 500); }
});

// GET /api/users/verify-link?token=
router.get('/verify-link', async (req, res) => {
  try {
    const user = await User.findOne({ token: req.query.token });
    if (!user) return res.redirect(`${process.env.FRONTEND_URL}/userlogin`);
    return res.redirect(`${process.env.FRONTEND_URL}/reset-password?token=${req.query.token}`);
  } catch (err) { return res.redirect(`${process.env.FRONTEND_URL}/userlogin`); }
});

// POST /api/users/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return error(res, 'Token and password required', 400);
    const user = await User.findOne({ token });
    if (!user) return error(res, 'Invalid or expired token', 400);
    const hashed = await bcrypt.hash(password, 10);
    await User.findByIdAndUpdate(user._id, { password: hashed, token: null });
    return success(res, 'Password updated successfully');
  } catch (err) { return error(res, err.message, 500); }
});


// ── PROTECTED ROUTES ───────────────────────────────────────────────────────────

// GET /api/users — List all users (admin only)
router.get('/', authMiddleware, async (req, res) => {
  try {
    // If the request is from an admin, filter to only show users who booked tickets with this admin
    if (req.user?.role === 'admin') {
      const myBuses = await Bus.find({ admin_id: req.user.id }).select('_id');
      const myBusIds = myBuses.map(b => b._id);
      
      const tickets = await Ticket.find({ bus_id: { $in: myBusIds } }).select('user_id');
      const userIds = [...new Set(tickets.map(t => t.user_id.toString()))];
      
      const users = await User.find({ _id: { $in: userIds } })
        .select('-password -token -otp -otp_expiry')
        .sort({ createdAt: -1 });
      return success(res, 'Users fetched for admin', users);
    }

    const users = await User.find().select('-password -token -otp -otp_expiry').sort({ createdAt: -1 });
    return success(res, 'Users fetched', users);
  } catch (err) { return error(res, err.message, 500); }
});

// GET /api/users/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -token -otp -otp_expiry');
    if (!user) return error(res, 'User not found', 404);
    return success(res, 'User found', user);
  } catch (err) { return error(res, err.message, 500); }
});

// PUT /api/users/:id
router.put('/:id', authMiddleware, userOnly, async (req, res) => {
  try {
    const { name, phone, gender, age } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { name, phone, gender, age }, { new: true }).select('-password -token -otp -otp_expiry');
    if (!user) return error(res, 'User not found', 404);
    return success(res, 'User updated', user);
  } catch (err) { return error(res, err.message, 500); }
});

// DELETE /api/users/:id (Admin only)
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return error(res, 'User not found', 404);
    return success(res, 'User deleted');
  } catch (err) { return error(res, err.message, 500); }
});

function _safe(u) {
  return { id: u._id, name: u.name, email: u.email, phone: u.phone, gender: u.gender, age: u.age, status: u.status };
}

module.exports = router;
