const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: parseInt(process.env.MAIL_PORT),
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

const sendActivationEmail = async (email, token, type = 'admin') => {
  const baseUrl = `http://localhost:5000/api/${type}s/activate?email=${encodeURIComponent(email)}&token=${token}`;
  await transporter.sendMail({
    from: `"Bus Reservation" <${process.env.MAIL_USER}>`,
    to: email,
    subject: 'Activate Your Account - Bus Reservation',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;background:#f9f9f9;border-radius:10px;">
        <h2 style="color:#6c63ff;">Activate Your Account</h2>
        <p>Click the button below to activate your account:</p>
        <a href="${baseUrl}" style="display:inline-block;padding:12px 24px;background:#6c63ff;color:white;border-radius:6px;text-decoration:none;font-weight:bold;">Activate Account</a>
        <p style="margin-top:20px;color:#999;font-size:12px;">If you did not register, ignore this email.</p>
      </div>
    `
  });
};

const sendForgotPasswordEmail = async (email, otp, type = 'admin') => {
  await transporter.sendMail({
    from: `"Bus Reservation" <${process.env.MAIL_USER}>`,
    to: email,
    subject: 'Reset Your Password OTP - Bus Reservation',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:20px;background:#f9f9f9;border-radius:10px;border:1px solid #eee;">
        <h2 style="color:#6c63ff;text-align:center;">Reset Your Password</h2>
        <p>Use the following 6-digit One-Time Password (OTP) to reset your account password:</p>
        <div style="background:#f1f1f1;padding:15px;text-align:center;font-size:24px;font-weight:bold;letter-spacing:5px;color:#333;border-radius:6px;margin:15px 0;">
          ${otp}
        </div>
        <p style="color:#999;font-size:12px;text-align:center;">This OTP code expires in 10 minutes.</p>
      </div>
    `
  });
};


module.exports = { sendActivationEmail, sendForgotPasswordEmail };
