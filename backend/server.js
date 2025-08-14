// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');

// Import routes
const paymentRoutes = require('./src/routes/paymentRoutes');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());

// Parse JSON bodies for API requests
app.use(express.json());

// Parse URL-encoded bodies for form submissions
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.send('HitPay Payment Backend API is running');
});

// Use payment routes
app.use('/api/payment', paymentRoutes);

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});