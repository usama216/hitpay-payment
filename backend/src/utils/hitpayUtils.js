// backend/src/utils/hitpayUtils.js
const crypto = require('crypto');

/**
 * Verify HitPay webhook signature
 * @param {string} signature - The HMAC signature from the request headers
 * @param {string} payload - The request body as a string
 * @returns {boolean} - Whether the signature is valid
 */
exports.verifyHmacSignature = (signature, payload) => {
  if (!signature || !payload) {
    return false;
  }
  
  try {
    // Get the webhook endpoint secret from environment variables
    const secret = process.env.HITPAY_WEBHOOK_ENDPOINT_SECRET;
    
    if (!secret) {
      console.error('HITPAY_WEBHOOK_ENDPOINT_SECRET is not set in environment variables');
      return false;
    }
    
    // Create HMAC using SHA-256 hash function and the secret
    const hmac = crypto.createHmac('sha256', secret);
    
    // Update HMAC with the payload
    hmac.update(payload);
    
    // Get the digest in hex format
    const calculatedSignature = hmac.digest('hex');
    
    // Compare the calculated signature with the provided signature
    return crypto.timingSafeEqual(
      Buffer.from(calculatedSignature, 'hex'),
      Buffer.from(signature, 'hex')
    );
  } catch (error) {
    console.error('Error verifying HMAC signature:', error);
    return false;
  }
};

/**
 * Format amount to HitPay format (2 decimal places)
 * @param {number} amount - The amount to format
 * @returns {string} - The formatted amount
 */
exports.formatAmount = (amount) => {
  return parseFloat(amount).toFixed(2);
};