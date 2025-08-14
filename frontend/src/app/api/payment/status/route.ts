import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { hitpayClient } from '@/lib/hitpayClient'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const paymentId = searchParams.get('payment_id')

    if (!paymentId) {
      return NextResponse.json(
        { error: 'Payment ID is required' },
        { status: 400 }
      )
    }

    // Create Supabase client
    const supabase = createClient()

    // First check our database for the payment status
    const { data: paymentData, error: dbError } = await supabase
      .from('payments')
      .select('*')
      .eq('payment_id', paymentId)
      .single()

    if (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.json(
        { error: 'Failed to retrieve payment information' },
        { status: 500 }
      )
    }

    if (!paymentData) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      )
    }

    // If the payment status is already completed or failed, return it
    if (['completed', 'failed', 'expired'].includes(paymentData.status)) {
      return NextResponse.json({
        status: paymentData.status,
        payment_id: paymentId,
        amount: paymentData.amount,
        currency: paymentData.currency,
      })
    }

    // If the payment is still pending, check with HitPay for the latest status
    try {
      const hitpayStatus = await hitpayClient.getPaymentStatus(paymentId)
      
      // Validate the response from HitPay
      if (!hitpayStatus || typeof hitpayStatus !== 'object' || !hitpayStatus.status) {
        console.error('Invalid response from HitPay:', hitpayStatus)
        throw new Error('Invalid response from payment provider')
      }

      // Update our database with the latest status
      const { error: updateError } = await supabase
        .from('payments')
        .update({ status: hitpayStatus.status })
        .eq('payment_id', paymentId)

      if (updateError) {
        console.error('Error updating payment status:', updateError)
      }

      return NextResponse.json({
        status: hitpayStatus.status,
        payment_id: paymentId,
        amount: paymentData.amount,
        currency: paymentData.currency,
      })
    } catch (hitpayError: any) {
      console.error('HitPay API error:', hitpayError)
      
      // If we can't reach HitPay, return the status we have in our database
      return NextResponse.json({
        status: paymentData.status,
        payment_id: paymentId,
        amount: paymentData.amount,
        currency: paymentData.currency,
        error: 'Could not verify latest payment status',
      })
    }
  } catch (error: any) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}