// backend/src/routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const createPaymentController = require('../controllers/createPaymentController');

// Create HitPay payment
router.post('/create', createPaymentController.createPayment);

// Process HitPay webhook
router.post('/webhook', paymentController.processWebhook);

// Get payment status
router.get('/status/:payment_id', paymentController.getPaymentStatus);

module.exports = router;