// backend/test-webhook.js
// A simple script to test the webhook endpoint

const axios = require('axios');

// Mock payment data
const mockPaymentData = {
  payment_id: 'test_payment_' + Date.now(),
  status: 'completed',
  amount: '100.00',
  currency: 'SGD',
  payment_method: 'card',
  payment_request: {
    reference: 'test_reference',
    email: 'test@example.com',
    purpose: 'Test Payment'
  }
};

// Function to send a test webhook
async function sendTestWebhook() {
  try {
    console.log('Sending test webhook to backend...');
    
    const response = await axios.post('http://localhost:5000/api/payment/webhook', mockPaymentData, {
      headers: {
        'Content-Type': 'application/json',
        'X-HITPAY-HMAC-SHA256': 'test_signature'
      }
    });
    
    console.log('Response:', response.data);
    console.log('Test webhook sent successfully!');
  } catch (error) {
    console.error('Error sending test webhook:', error.response ? error.response.data : error.message);
  }
}

// Execute the test
sendTestWebhook();