// backend/test-api.js
const axios = require('axios');

/**
 * Simple test script to verify the backend payment API
 */
async function testCreatePayment() {
  try {
    console.log('Testing create payment API...');
    
    const response = await axios.post('http://localhost:5000/api/payment/create', {
      amount: 10.00,
      currency: 'SGD',
      name: 'Test User',
      email: 'test@example.com',
      phone: '1234567890',
      purpose: 'API Test',
      reference_number: `test-${Date.now()}`,
    });
    
    console.log('Response status:', response.status);
    console.log('Response data:', response.data);
    
    if (response.data.success && response.data.payment_url) {
      console.log('✅ Test passed! Payment URL received:', response.data.payment_url);
    } else {
      console.log('❌ Test failed! No payment URL in response');
    }
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the test
testCreatePayment();