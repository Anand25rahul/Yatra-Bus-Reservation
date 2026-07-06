// Entrypoint for reservation-backend
require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const connectDB  = require('./config/database');

const adminRoutes  = require('./routes/adminRoutes');
const busRoutes    = require('./routes/busRoutes');
const userRoutes   = require('./routes/userRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const authRoutes   = require('./routes/authRoutes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',    authRoutes);
app.use('/api/admins',  adminRoutes);
app.use('/api/buses',   busRoutes);
app.use('/api/users',   userRoutes);
app.use('/api/tickets', ticketRoutes);


// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', db: 'MongoDB' }));

// 404
app.use((req, res) => res.status(404).json({ statusCode: 404, message: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ statusCode: 500, message: 'Internal Server Error' });
});

// ─── Connect DB then Start ────────────────────────────────────────────────────
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🍃 MongoDB → ${process.env.DB_URI}`);
  });
});

module.exports = app;
