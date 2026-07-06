const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const Admin   = require('../models/Admin');
const User    = require('../models/User');
const { success, error } = require('../utils/response');

const { v4: uuidv4 } = require('uuid');
const { sendActivationEmail, sendForgotPasswordEmail } = require('../utils/mailer');

// POST /api/auth/signup — Unified Register (Admin or User)
router.post('/signup', async (req, res) => {
  try {
    const { name, username, email, password, phone } = req.body;
    if (!name || !username || !email || !password || !phone)
      return error(res, 'Name, username, email, password, and phone are required', 400);

    const lowercaseEmail = email.toLowerCase().trim();
    const lowercaseUsername = username.toLowerCase().trim();

    // Check if email already exists in either Admin or User
    const existingAdminEmail = await Admin.findOne({ email: lowercaseEmail });
    const existingUserEmail  = await User.findOne({ email: lowercaseEmail });
    if (existingAdminEmail || existingUserEmail)
      return error(res, 'Email already registered', 409);

    // Check if username already exists in either Admin or User
    const existingAdminUsername = await Admin.findOne({ username: lowercaseUsername });
    const existingUserUsername  = await User.findOne({ username: lowercaseUsername });
    if (existingAdminUsername || existingUserUsername)
      return error(res, 'Username already taken', 409);

    const hashed = await bcrypt.hash(password, 10);
    const token  = uuidv4();

    // If GST number or Travels name is present, register as Travel Agency (Admin)
    if (req.body.gst_number || req.body.travels_name) {
      const { gst_number, travels_name } = req.body;
      if (!gst_number || !travels_name)
        return error(res, 'GST number and travels name are required for agency accounts', 400);

      const admin = await Admin.create({
        name, username: lowercaseUsername, email: lowercaseEmail, password: hashed, phone,
        gst_number, travels_name, token, status: 'inactive', role: 'admin'
      });

      sendActivationEmail(lowercaseEmail, token, 'admin').catch(console.error);
      return success(res, 'Admin registered successfully. Check email to activate.', {
        id: admin._id, name: admin.name, username: admin.username, email: admin.email, travels_name: admin.travels_name, role: 'admin'
      }, 201);
    } 
    
    // Otherwise, register as Traveler User
    else {
      const { gender, age } = req.body;
      if (!gender || !age)
        return error(res, 'Gender and age are required for traveler accounts', 400);

      const user = await User.create({
        name, username: lowercaseUsername, email: lowercaseEmail, password: hashed, phone,
        gender, age: parseInt(age), token, status: 'inactive'
      });

      sendActivationEmail(lowercaseEmail, token, 'user').catch(console.error);
      return success(res, 'Traveler registered successfully. Check email to activate.', {
        id: user._id, name: user.name, username: user.username, email: user.email, gender: user.gender, age: user.age, role: 'user'
      }, 201);
    }
  } catch (err) {
    return error(res, err.message, 500);
  }
});

// POST /api/auth/login — Unified Login (Admin or User)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body; // email field holds email or username
    if (!email || !password) return error(res, 'Email/Username and password required', 400);

    const identifier = email.toLowerCase().trim();

    // 1. Try Admin first (look up by email or username)
    const admin = await Admin.findOne({ $or: [{ email: identifier }, { username: identifier }] });
    if (admin) {
      if (admin.status !== 'active') return error(res, 'Admin account not activated. Check your email.', 403);
      const match = await bcrypt.compare(password, admin.password);
      if (!match) return error(res, 'Invalid password', 401);

      const token = jwt.sign(
        { id: admin._id, role: admin.role || 'admin', email: admin.email, username: admin.username },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      return success(res, 'Admin login successful', {
        id: admin._id,
        name: admin.name,
        username: admin.username,
        email: admin.email,
        phone: admin.phone,
        travels_name: admin.travels_name,
        role: admin.role || 'admin',
        token
      });
    }

    // 2. Try User second (look up by email or username)
    const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] });
    if (user) {
      if (user.status !== 'active') return error(res, 'User account not activated. Check your email.', 403);
      const match = await bcrypt.compare(password, user.password);
      if (!match) return error(res, 'Invalid password', 401);

      const token = jwt.sign(
        { id: user._id, role: 'user', email: user.email, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      return success(res, 'User login successful', {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        gender: user.gender,
        age: user.age,
        role: 'user',
        token
      });
    }

    return error(res, 'Account not found with this Email/Username.', 404);
  } catch (err) {
    return error(res, err.message, 500);
  }
});

// POST /api/auth/forgot-password?email= — Unified Forgot Password with OTP
router.post('/forgot-password', async (req, res) => {
  try {
    const email = (req.query.email || '').toLowerCase().trim();
    if (!email) return error(res, 'Email is required', 400);

    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // 1. Try Admin
    let admin = await Admin.findOne({ email });
    if (admin) {
      await Admin.findByIdAndUpdate(admin._id, { otp, otp_expiry: expiry });
      sendForgotPasswordEmail(admin.email, otp, 'admin').catch(console.error);
      return success(res, 'OTP has been sent to your registered email.');
    }

    // 2. Try User
    let user = await User.findOne({ email });
    if (user) {
      await User.findByIdAndUpdate(user._id, { otp, otp_expiry: expiry });
      sendForgotPasswordEmail(user.email, otp, 'user').catch(console.error);
      return success(res, 'OTP has been sent to your registered email.');
    }

    return error(res, 'Account not found with this email.', 404);
  } catch (err) {
    return error(res, err.message, 500);
  }
});

// POST /api/auth/reset-password — Unified Reset Password with OTP
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, password } = req.body;
    if (!email || !otp || !password) return error(res, 'Email, OTP, and new password are required.', 400);

    const cleanedEmail = email.toLowerCase().trim();

    // 1. Try Admin reset
    let admin = await Admin.findOne({ email: cleanedEmail, otp });
    if (admin) {
      if (new Date() > admin.otp_expiry) {
        return error(res, 'OTP has expired. Please request a new one.', 400);
      }
      const hashed = await bcrypt.hash(password, 10);
      await Admin.findByIdAndUpdate(admin._id, { password: hashed, otp: null, otp_expiry: null });
      return success(res, 'Password reset successful.');
    }

    // 2. Try User reset
    let user = await User.findOne({ email: cleanedEmail, otp });
    if (user) {
      if (new Date() > user.otp_expiry) {
        return error(res, 'OTP has expired. Please request a new one.', 400);
      }
      const hashed = await bcrypt.hash(password, 10);
      await User.findByIdAndUpdate(user._id, { password: hashed, otp: null, otp_expiry: null });
      return success(res, 'Password reset successful.');
    }

    return error(res, 'Invalid OTP or email address.', 400);
  } catch (err) {
    return error(res, err.message, 500);
  }
});

// POST /api/auth/resend-activation — Unified Resend Activation Link
router.post('/resend-activation', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return error(res, 'Email/Username is required', 400);

    const identifier = email.toLowerCase().trim();

    // 1. Check Admin
    let account = await Admin.findOne({ $or: [{ email: identifier }, { username: identifier }] });
    let type = 'admin';

    // 2. Check User
    if (!account) {
      account = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] });
      type = 'user';
    }

    if (!account) {
      return error(res, 'No account found with this email or username', 404);
    }

    if (account.status === 'active') {
      return error(res, 'Account is already active. Please sign in.', 400);
    }

    // Generate token if not already exists
    let token = account.token;
    if (!token) {
      token = uuidv4();
      if (type === 'admin') {
        await Admin.findByIdAndUpdate(account._id, { token });
      } else {
        await User.findByIdAndUpdate(account._id, { token });
      }
    }

    await sendActivationEmail(account.email, token, type);
    return success(res, 'Activation link resent successfully! Check your email.');
  } catch (err) {
    return error(res, err.message, 500);
  }
});

module.exports = router;


