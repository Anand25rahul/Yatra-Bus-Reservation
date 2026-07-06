const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const Admin   = require('../models/Admin');
const { sendActivationEmail, sendForgotPasswordEmail } = require('../utils/mailer');
const { success, error } = require('../utils/response');
const { authMiddleware, adminOnly } = require('../middleware/authMiddleware');


const sign = (admin) => jwt.sign(
  { id: admin._id, role: 'admin', email: admin.email },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

// ── PUBLIC ROUTES ──────────────────────────────────────────────────────────────

// POST /api/admins — Register Admin
router.post('/', async (req, res) => {
  try {
    const { name, email, password, phone, gst_number, travels_name } = req.body;
    if (!name || !email || !password || !phone || !gst_number || !travels_name)
      return error(res, 'All fields are required', 400);

    if (await Admin.findOne({ email }))
      return error(res, 'Email already registered', 409);

    const hashed = await bcrypt.hash(password, 10);
    const token  = uuidv4();
    const admin  = await Admin.create({ name, email, password: hashed, phone, gst_number, travels_name, token, status: 'inactive' });

    sendActivationEmail(email, token, 'admin').catch(console.error);
    return success(res, 'Registered! Check your email to activate.', _safe(admin), 201);
  } catch (err) { return error(res, err.message, 500); }
});

// POST /api/admins/verify-by-email — Login → returns JWT
router.post('/verify-by-email', async (req, res) => {
  try {
    const { email, password } = req.query;
    if (!email || !password) return error(res, 'Email and password required', 400);

    const admin = await Admin.findOne({ email });
    if (!admin) return error(res, 'Admin not found', 404);
    if (admin.status !== 'active') return error(res, 'Account not activated. Check your email.', 403);

    const match = await bcrypt.compare(password, admin.password);
    if (!match) return error(res, 'Invalid password', 401);

    const accessToken = sign(admin);
    return success(res, 'Login successful', { ..._safe(admin), token: accessToken });
  } catch (err) { return error(res, err.message, 500); }
});

// POST /api/admins/verify-by-phone — Login by phone → returns JWT
router.post('/verify-by-phone', async (req, res) => {
  try {
    const { phone, password } = req.query;
    const admin = await Admin.findOne({ phone });
    if (!admin) return error(res, 'Admin not found', 404);
    if (admin.status !== 'active') return error(res, 'Account not activated', 403);

    const match = await bcrypt.compare(password, admin.password);
    if (!match) return error(res, 'Invalid password', 401);

    const accessToken = sign(admin);
    return success(res, 'Login successful', { ..._safe(admin), token: accessToken });
  } catch (err) { return error(res, err.message, 500); }
});

// GET /api/admins/activate
router.get('/activate', async (req, res) => {
  try {
    const { email, token } = req.query;
    if (!email || !token) {
      return res.send('<div style="font-family:Arial,sans-serif;text-align:center;padding:40px;background:#0f0e17;color:#fff;min-height:100vh"><h2 style="color:#ef4444;">❌ Invalid Link</h2><p style="color:#9090b0;">Activation parameters are missing.</p></div>');
    }
    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return res.send('<div style="font-family:Arial,sans-serif;text-align:center;padding:40px;background:#0f0e17;color:#fff;min-height:100vh"><h2 style="color:#ef4444;">❌ Account Not Found</h2><p style="color:#9090b0;">No registered agency found with this email.</p></div>');
    }
    if (admin.status === 'active') {
      return res.send(`<div style="font-family:Arial,sans-serif;text-align:center;padding:40px;background:#0f0e17;color:#fff;min-height:100vh"><h2 style="color:#6c63ff;">✅ Already Active</h2><p style="color:#9090b0;">Your agency account is already active. You can <a href="${process.env.FRONTEND_URL}/login" style="color:#ff6584;text-decoration:none;font-weight:bold;">login here</a>.</p></div>`);
    }
    if (admin.token !== token) {
      return res.send('<div style="font-family:Arial,sans-serif;text-align:center;padding:40px;background:#0f0e17;color:#fff;min-height:100vh"><h2 style="color:#ef4444;">❌ Invalid Token</h2><p style="color:#9090b0;">The activation link is invalid or has expired.</p></div>');
    }
    await Admin.findByIdAndUpdate(admin._id, { status: 'active', token: null });
    return res.send(`<div style="font-family:Arial,sans-serif;text-align:center;padding:40px;background:#0f0e17;color:#fff;min-height:100vh"><h2 style="color:#6c63ff;">✅ Account Activated!</h2><p style="color:#9090b0;">Your agency has been successfully activated. You can now <a href="${process.env.FRONTEND_URL}/login" style="color:#ff6584;text-decoration:none;font-weight:bold;">login here</a>.</p></div>`);
  } catch (err) { return res.send('<h2 style="color:red">Activation failed.</h2>'); }
});

// POST /api/admins/forgot-password?email=
router.post('/forgot-password', async (req, res) => {
  try {
    const admin = await Admin.findOne({ email: req.query.email });
    if (!admin) return error(res, 'Admin not found', 404);
    const token = uuidv4();
    await Admin.findByIdAndUpdate(admin._id, { token });
    sendForgotPasswordEmail(admin.email, token, 'admin').catch(console.error);
    return success(res, 'Password reset email sent');
  } catch (err) { return error(res, err.message, 500); }
});

// GET /api/admins/verify-link?token=
router.get('/verify-link', async (req, res) => {
  try {
    const admin = await Admin.findOne({ token: req.query.token });
    if (!admin) return res.redirect(`${process.env.FRONTEND_URL}/adminlogin`);
    return res.redirect(`${process.env.FRONTEND_URL}/reset-password?token=${req.query.token}`);
  } catch (err) { return res.redirect(`${process.env.FRONTEND_URL}/adminlogin`); }
});

// POST /api/admins/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return error(res, 'Token and password required', 400);
    const admin = await Admin.findOne({ token });
    if (!admin) return error(res, 'Invalid or expired token', 400);
    const hashed = await bcrypt.hash(password, 10);
    await Admin.findByIdAndUpdate(admin._id, { password: hashed, token: null });
    return success(res, 'Password updated successfully');
  } catch (err) { return error(res, err.message, 500); }
});


// ── PROTECTED ROUTES (require valid admin JWT) ─────────────────────────────────

// GET /api/admins — Get all admins (travel agencies)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const admins = await Admin.find().select('-password -token -otp -otp_expiry').sort({ createdAt: -1 });
    return success(res, 'Admins fetched', admins);
  } catch (err) { return error(res, err.message, 500); }
});

// GET /api/admins/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id).select('-password -token -otp -otp_expiry');
    if (!admin) return error(res, 'Admin not found', 404);
    return success(res, 'Admin found', admin);
  } catch (err) { return error(res, err.message, 500); }
});

// PUT /api/admins/:id
router.put('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { name, phone, gst_number, travels_name, upiId } = req.body;
    const admin = await Admin.findByIdAndUpdate(req.params.id, { name, phone, gst_number, travels_name, upiId }, { new: true }).select('-password -token -otp -otp_expiry');
    if (!admin) return error(res, 'Admin not found', 404);
    return success(res, 'Admin updated', admin);
  } catch (err) { return error(res, err.message, 500); }
});

// DELETE /api/admins/:id (Admin only)
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const admin = await Admin.findByIdAndDelete(req.params.id);
    if (!admin) return error(res, 'Admin not found', 404);
    return success(res, 'Admin deleted');
  } catch (err) { return error(res, err.message, 500); }
});

function _safe(a) {
  return { id: a._id, name: a.name, email: a.email, travels_name: a.travels_name, phone: a.phone, status: a.status, upiId: a.upiId || '7277772254@pthdfc' };
}

module.exports = router;


