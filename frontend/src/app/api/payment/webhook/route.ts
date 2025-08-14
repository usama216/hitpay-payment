// src/app/api/payment/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Get the raw request body as text for signature verification
    const rawBody = await request.text();
    
    // Get the HMAC signature from the request headers
    const hmacSignature = request.headers.get('X-HITPAY-HMAC-SHA256') || '';
    
    // Forward the webhook to our Express backend
    const response = await fetch('http://localhost:5000/api/payment/webhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-HITPAY-HMAC-SHA256': hmacSignature
      },
      body: rawBody
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Error from backend webhook handler:', errorData);
      return NextResponse.json(errorData, { status: response.status });
    }
    
    // Return the response from our backend
    const responseData = await response.json();
    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
