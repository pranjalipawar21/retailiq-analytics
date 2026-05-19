require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const authRoutes      = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const salesRoutes     = require('./routes/sales');
const productRoutes   = require('./routes/products');
const customerRoutes  = require('./routes/customers');
const uploadRoutes    = require('./routes/upload');
const reportRoutes    = require('./routes/reports');

const app = express();

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
const uploadDir = path.join(__dirname, process.env.UPLOAD_DIR || 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/sales',     salesRoutes);
app.use('/api/products',  productRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/upload',    uploadRoutes);
app.use('/api/reports',   reportRoutes);

// ── Health check ────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'RetailIQ API' });
});

// ── Error handler ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`RetailIQ API running on http://localhost:${PORT}`));
