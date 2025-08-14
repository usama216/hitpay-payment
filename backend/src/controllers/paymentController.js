// backend/src/controllers/paymentController.js
const { verifyHmacSignature } = require('../utils/hitpayUtils');

/**
 * Process HitPay webhook
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.processWebhook = async (req, res) => {
  try {
    console.log('Received webhook from HitPay:', req.body);
    
    // Get the HMAC signature from the request headers
    const hmacSignature = req.headers['x-hitpay-hmac-sha256'];
    
    // In a production environment, you should verify the signature
    // Uncomment in production
    // const isValid = verifyHmacSignature(hmacSignature, JSON.stringify(req.body));
    // if (!isValid) {
    //   return res.status(401).json({ error: 'Invalid signature' });
    // }
    
    // Extract payment information
    const { payment_id, status, payment_request } = req.body;
    
    if (!payment_id || !status) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Process the payment based on status
    switch (status) {
      case 'completed':
        // Payment completed successfully
        // Update your database, send confirmation emails, etc.
        console.log(`Payment ${payment_id} completed successfully`);
        // Here you would typically:
        // 1. Update payment status in your database
        // 2. Trigger order fulfillment process
        // 3. Send confirmation email to customer
        break;
        
      case 'failed':
        // Payment failed
        console.log(`Payment ${payment_id} failed`);
        // Update payment status in your database
        break;
        
      case 'pending':
        // Payment is pending
        console.log(`Payment ${payment_id} is pending`);
        // Update payment status in your database
        break;
        
      case 'expired':
        // Payment expired
        console.log(`Payment ${payment_id} expired`);
        // Update payment status in your database
        break;
        
      default:
        console.log(`Received webhook for payment ${payment_id} with status ${status}`);
    }
    
    // Always return a 200 response to acknowledge receipt of the webhook
    return res.json({ success: true });
    
  } catch (error) {
    console.error('Error processing webhook:', error);
    // Still return a 200 response to prevent HitPay from retrying
    // but log the error for debugging
    return res.json({ success: false, error: 'Internal server error' });
  }
};

/**
 * Get payment status
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getPaymentStatus = async (req, res) => {
  try {
    const { payment_id } = req.params;
    
    if (!payment_id) {
      return res.status(400).json({ error: 'Payment ID is required' });
    }
    
    // In a real implementation, you would:
    // 1. Check your database for the payment status
    // 2. If needed, call HitPay API to get the latest status
    
    // Mock response for now
    return res.json({
      payment_id,
      status: 'completed', // or 'pending', 'failed', 'expired'
      amount: '100.00',
      currency: 'SGD',
    });
    
  } catch (error) {
    console.error('Error getting payment status:', error);
    return res.status(500).json({ error: 'Failed to retrieve payment status' });
  }
};