# HitPay Payment Integration Backend

This is the backend server for handling HitPay payment integration. It receives webhooks from the frontend and processes payment status updates.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Create a `.env` file in the backend directory with the following variables (or use the existing one):
   ```
   PORT=5000
   HITPAY_API_KEY=your_hitpay_api_key_here
   HITPAY_SALT=your_hitpay_salt_here
   HITPAY_WEBHOOK_ENDPOINT_SECRET=your_hitpay_webhook_endpoint_secret_here
   NODE_ENV=development
   ```

3. Start the server:
   ```
   npm start
   ```
   
   For development with auto-restart:
   ```
   npm run dev
   ```

## Testing

You can test the webhook endpoint using the provided test script:

```
node test-webhook.js
```

This will send a mock webhook to the backend server and display the response.

## API Endpoints

- `GET /` - Health check endpoint
- `POST /api/payment/webhook` - HitPay webhook endpoint
- `GET /api/payment/status/:payment_id` - Get payment status

## Integration with Frontend

The frontend should be configured to forward HitPay webhooks to this backend server. The webhook URL in the frontend should be set to:

```
http://localhost:5000/api/payment/webhook
```

## Production Considerations

1. In production, make sure to uncomment the signature verification code in the webhook handler.
2. Use proper environment variables for production settings.
3. Consider adding database integration to store payment information.