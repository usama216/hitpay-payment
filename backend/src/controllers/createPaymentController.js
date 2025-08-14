// backend/src/controllers/createPaymentController.js
const axios = require('axios');
const { formatAmount } = require('../utils/hitpayUtils');

/**
 * Create a HitPay payment
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.createPayment = async (req, res) => {
  try {
    console.log('Creating HitPay payment with data:', req.body);
    
    // Extract payment information from request body
    const { 
      amount, 
      currency, 
      name, 
      email, 
      phone, 
      purpose, 
      reference_number,
      payment_methods
    } = req.body;
    
    // Validate required fields
    if (!amount || !currency || !name || !email) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing required fields' 
      });
    }
    
    // Get API key from environment variables
    const apiKey = process.env.HITPAY_API_KEY;
    if (!apiKey) {
      console.error('HITPAY_API_KEY is not set in environment variables');
      return res.status(500).json({ 
        success: false,
        error: 'Payment service configuration error' 
      });
    }
    
    // Check if we're in test mode
    const isTestMode = process.env.NODE_ENV !== 'production' && apiKey === 'test_key';
    
    if (isTestMode) {
      console.log('Running in test mode, returning mock payment URL and hostel URL');
      
      // Generate a mock payment ID
      const mockPaymentId = `mock_${Date.now()}`;
      
      // Create a mock payment URL that points to our success page with parameters
      const mockPaymentUrl = `http://localhost:3001/payment/success?payment_id=${mockPaymentId}&reference_number=${reference_number || `order-${Date.now()}`}&status=completed`;
      
      // Create a proper redirect URL for HitPay that will return to our site with payment details
      const redirectUrl = `http://localhost:3001/payment/success?payment_id=${mockPaymentId}&reference_number=${reference_number || `order-${Date.now()}`}&status=completed`;
      
      // Return mock payment data with proper HitPay URLs and redirect configuration
      return res.json({
        success: true,
        payment_id: mockPaymentId,
        payment_url: mockPaymentUrl,
        hostel_url: 'http://localhost:3001/hostel/123', // Static hostel URL for testing
        hitpay_hosted_url: `https://securecheckout.sandbox.hit-pay.com/payment-request/@codes-logic/9fa1cba7-6ef1-4056-a7d0-17cb4ac77028/checkout?redirect_url=${encodeURIComponent(redirectUrl)}`, // User's specific HitPay URL with redirect
        hitpay_custom_url: `https://securecheckout.sandbox.hit-pay.com/payment-request/@codes-logic?amount=${parseFloat(amount).toFixed(2)}&currency=SGD&redirect_url=${encodeURIComponent(redirectUrl)}`, // User's custom amount URL with amount and redirect
        booking_details: {
          hostel_id: '123', // Add hostel_id for navigation
          hostel_name: 'Test Hostel',
          check_in: '2023-12-01',
          check_out: '2023-12-05',
          guests: 2,
          room_type: 'Deluxe',
          total_price: parseFloat(amount)
        }
      });
    }
    
    // For production mode, continue with real HitPay integration
    // Determine API endpoint based on environment
    const isLive = process.env.NODE_ENV === 'production';
    const apiEndpoint = isLive
      ? 'https://api.hit-pay.com/v1'
      : 'https://api.sandbox.hit-pay.com/v1';
    
    // Create payment options
    const paymentOptions = {
      amount: formatAmount(amount),
      currency,
      name,
      email,
      phone,
      purpose: purpose || 'Payment for services',
      reference_number: reference_number || `order-${Date.now()}`,
      redirect_url: process.env.HITPAY_REDIRECT_URL || 'http://localhost:3001/payment/success',
      webhook: process.env.HITPAY_WEBHOOK_URL || 'http://localhost:5000/api/payment/webhook'
    };
    
    // Add payment methods if provided
    if (payment_methods) {
      paymentOptions.payment_methods = payment_methods;
    }
    
    console.log('Sending request to HitPay API:', {
      endpoint: `${apiEndpoint}/payment-requests`,
      options: paymentOptions
    });
    
    // Make request to HitPay API
    const response = await axios.post(
      `${apiEndpoint}/payment-requests`,
      paymentOptions,
      {
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey,
          'X-Requested-With': 'XMLHttpRequest'
        }
      }
    );
    
    console.log('HitPay API response:', response.data);
    
    // Return payment URL to client
    return res.json({
      success: true,
      payment_id: response.data.id,
      payment_url: response.data.url
    });
    
  } catch (error) {
    console.error('Error creating HitPay payment:', error.response?.data || error.message);
    
    return res.status(500).json({
      success: false,
      error: error.response?.data?.message || 'Failed to create payment'
    });
  }
};