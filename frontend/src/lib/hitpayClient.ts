// src/lib/hitpayClient.ts

/**
 * HitPay API Client
 * 
 * This utility provides methods to interact with the HitPay payment gateway API.
 * Documentation: https://developer.hit-pay.com/
 */

interface CreatePaymentOptions {
  amount: number;
  currency: string;
  name: string;
  email: string;
  phone?: string;
  purpose?: string;
  reference_number?: string;
  redirect_url?: string;
  webhook?: string;
  payment_methods?: string[];
  expires_after?: number; // in seconds
  allow_repeated_payments?: boolean;
}

interface HitPayResponse {
  id: string;
  url: string;
  status: string;
  payment_methods: string[];
  currency: string;
  amount: string;
  reference_number?: string;
}

class HitPayClient {
  private apiKey: string;
  private apiEndpoint: string;
  private isLive: boolean;

  constructor() {
    this.apiKey = process.env.HITPAY_API_KEY || '';
    this.isLive = process.env.NODE_ENV === 'production';
    this.apiEndpoint = this.isLive 
      ? 'https://api.hit-pay.com/v1'
      : 'https://api.sandbox.hit-pay.com/v1';
    
    if (!this.apiKey || this.apiKey === 'sk_test_XXXX') {
      console.error('HitPay API key is not set or using placeholder value. Please set a valid HITPAY_API_KEY environment variable.');
      console.warn('You need to sign up for a HitPay account and get a valid API key from https://dashboard.hit-pay.com/');
    }
    
    console.log('HitPay client initialized:', {
      apiEndpoint: this.apiEndpoint,
      isLive: this.isLive,
      apiKeyAvailable: !!this.apiKey && this.apiKey !== 'sk_test_XXXX',
      redirectUrl: process.env.NEXT_PUBLIC_HITPAY_REDIRECT_URL,
      webhookUrl: process.env.HITPAY_WEBHOOK_URL
    });
  }

  /**
   * Create a payment request
   * @param options Payment options
   * @returns Payment response with URL to redirect the customer to
   */
  async createPayment(options: CreatePaymentOptions): Promise<HitPayResponse> {
    try {
      console.log('Creating HitPay payment with options:', {
        ...options,
        amount: options.amount.toFixed(2)
      });
      console.log('Using API endpoint:', this.apiEndpoint);
      console.log('API Key available:', !!this.apiKey);
      
      const response = await fetch(`${this.apiEndpoint}/payment-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.apiKey,
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({
          ...options,
          // Convert amount to string with 2 decimal places as required by HitPay
          amount: options.amount.toFixed(2)
        })
      });

      console.log('HitPay API response status:', response.status, response.statusText);
      console.log('Response headers:', Object.fromEntries([...response.headers.entries()]));
      
      // Get the raw response text first for debugging
      const responseText = await response.text();
      console.log('Raw response from HitPay:', responseText.substring(0, 200) + (responseText.length > 200 ? '...' : ''));
      
      // Safely parse the response
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (parseError) {
        console.error('Invalid JSON response from HitPay API:', parseError);
        throw new Error(`HitPay API returned invalid JSON response. Status: ${response.status} ${response.statusText}`);
      }

      if (!response.ok) {
        console.error('HitPay API error response:', responseData);
        throw new Error(`HitPay API error: ${responseData.message || response.statusText}`);
      }

      // Validate the response structure
      if (!responseData.id || !responseData.url) {
        console.error('Invalid HitPay response structure:', responseData);
        throw new Error('HitPay API returned an incomplete response');
      }

      console.log('Successfully created HitPay payment:', {
        id: responseData.id,
        url: responseData.url,
        status: responseData.status
      });
      
      return responseData;
    } catch (error) {
      console.error('Error creating HitPay payment:', error);
      throw error;
    }
  }

  /**
   * Verify a webhook signature
   * @param hmacSignature The HMAC signature from the webhook request header
   * @param requestBody The raw request body as a string
   * @returns Boolean indicating if the signature is valid
   */
  verifyWebhookSignature(hmacSignature: string, requestBody: string): boolean {
    // In a real implementation, you would use crypto to verify the HMAC signature
    // This is a placeholder for the actual implementation
    console.log('Verifying webhook signature:', hmacSignature);
    return true; // Replace with actual verification logic
  }

  /**
   * Get payment status
   * @param paymentId The payment ID to check
   * @returns Payment status
   */
  async getPaymentStatus(paymentId: string): Promise<any> {
    try {
      const response = await fetch(`${this.apiEndpoint}/payment-requests/${paymentId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.apiKey,
          'X-Requested-With': 'XMLHttpRequest'
        }
      });

      // Safely parse the response
      let responseData;
      try {
        responseData = await response.json();
      } catch (parseError) {
        console.error('Invalid JSON response from HitPay API:', parseError);
        throw new Error(`HitPay API returned invalid JSON response. Status: ${response.status} ${response.statusText}`);
      }

      if (!response.ok) {
        throw new Error(`HitPay API error: ${responseData.message || response.statusText}`);
      }

      // Validate the response structure
      if (!responseData || typeof responseData !== 'object') {
        console.error('Invalid HitPay response structure:', responseData);
        throw new Error('HitPay API returned an invalid response');
      }

      return responseData;
    } catch (error) {
      console.error('Error getting HitPay payment status:', error);
      throw error;
    }
  }
}

// Export a singleton instance
export const hitpayClient = new HitPayClient();