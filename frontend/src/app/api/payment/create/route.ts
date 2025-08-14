// src/app/api/payment/create/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { hitpayClient } from '@/lib/hitpayClient';

export async function POST(request: NextRequest) {
  console.log('Payment creation request received');
  try {
    // Safely parse the request body
    let body;
    try {
      body = await request.json();
      console.log('Request body:', body);
    } catch (parseError) {
      console.error('Invalid JSON in request body');
      return NextResponse.json(
        { error: 'Invalid request format' },
        { status: 400 }
      );
    }
    const { amount, currency, name, email, phone, purpose, reference_number, payment_method } = body;

    // Validate required fields
    if (!amount || !currency || !name || !email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create payment options
    const paymentOptions = {
      amount,
      currency,
      name,
      email,
      phone,
      purpose: purpose || 'Payment for services',
      reference_number: reference_number || `order-${Date.now()}`,
      redirect_url: process.env.NEXT_PUBLIC_HITPAY_REDIRECT_URL,
      webhook: process.env.HITPAY_WEBHOOK_URL,
      // Filter payment methods based on user selection if provided
      payment_methods: payment_method ? [payment_method] : undefined,
    };

    // Real HitPay integration
    console.log('Creating payment with HitPay client');
    console.log('Redirect URL:', process.env.NEXT_PUBLIC_HITPAY_REDIRECT_URL || 'http://localhost:3001/payment/status');
    console.log('Webhook URL:', process.env.HITPAY_WEBHOOK_URL || 'http://localhost:3001/api/payment/webhook');
    
    try {
      const paymentResponse = await hitpayClient.createPayment(paymentOptions);

      // Log the successful payment creation and the URL we're returning
      console.log('Successfully created payment:', paymentResponse);
      
      // Return the payment URL to the client
      return NextResponse.json({ 
        success: true, 
        payment_id: paymentResponse.id,
        payment_url: paymentResponse.url 
      });
    } catch (error: any) {
      console.error('Error from HitPay API:', error);
      return NextResponse.json(
        { error: error.message || 'Failed to create payment with HitPay' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error creating payment:', error);
    return NextResponse.json(
      { error: 'Failed to create payment' },
      { status: 500 }
    );
  }
}