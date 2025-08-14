// src/components/book-now/PaymentStep.tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'

type Props = {
  subtotal: number
  tax: number
  total: number
  discountAmount: number
  appliedVoucher?: { code: string } | null
  selectedPackage?: string
  customer: { name: string; email: string; phone: string }
  onBack: () => void
  onComplete: () => void
}

export default function PaymentStep({
  subtotal,
  tax,
  total,
  discountAmount,
  appliedVoucher,
  selectedPackage,
  customer,
  onBack,
  onComplete,
}: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // HitPay integration - Call backend directly
  const handlePay = async () => {
    setLoading(true)
    setError(null)
    
    try {
      console.log('Creating HitPay payment for booking')
      // Call backend API endpoint to create a HitPay payment
      const response = await fetch('http://localhost:5000/api/payment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: total,
          currency: 'SGD', // Singapore Dollar
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          purpose: selectedPackage ? `Booking for ${selectedPackage}` : 'Booking payment',
          reference_number: `booking-${Date.now()}`,
        }),
      })

      const data = await response.json()
      console.log('Payment creation response from backend:', data)

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to create payment')
      }

      // Store booking details in localStorage for later use regardless of redirect path
      if (data.booking_details) {
        localStorage.setItem('booking_details', JSON.stringify(data.booking_details))
        console.log('Booking details stored in localStorage:', data.booking_details)
      }
      
      // Check if hitpay_custom_url is provided (for custom amount)
      if (data.hitpay_custom_url) {
        console.log('HitPay custom URL found in response:', data.hitpay_custom_url)
        
        // Redirect to HitPay custom amount page
        console.log('Redirecting to HitPay custom amount page')
        window.location.href = data.hitpay_custom_url
      }
      // Check if hitpay_hosted_url is provided (for fixed amount)
      else if (data.hitpay_hosted_url) {
        console.log('HitPay hosted URL found in response:', data.hitpay_hosted_url)
        
        // Redirect to HitPay hosted page
        console.log('Redirecting to HitPay hosted page')
        window.location.href = data.hitpay_hosted_url
      }
      // Check if hostel URL is provided for testing
      else if (data.hostel_url) {
        console.log('Hostel URL found in response:', data.hostel_url)
        console.log('Booking details:', data.booking_details)

        
        // Redirect to hostel page for testing
        console.log('Redirecting to hostel page for testing')
        window.location.href = data.hostel_url
      } else {
        // Redirect to HitPay payment page
        console.log('Redirecting to HitPay payment page:', data.payment_url)
        window.location.href = data.payment_url
      }
    } catch (err: any) {
      console.error('Payment error:', err)
      setError(err.message || 'An error occurred while processing your payment')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">Payment</h3>

      <Card>
        <CardContent className="space-y-2 pt-4">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount {appliedVoucher ? `(${appliedVoucher.code})` : ''}</span>
              <span>- ${discountAmount.toFixed(2)}</span>
            </div>
          )}
          {selectedPackage && (
            <div className="flex justify-between text-blue-600">
              <span>Package</span>
              <span>Applied</span>
            </div>
          )}
          <div className="flex justify-between text-sm text-gray-600">
            <span>GST</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg border-t pt-2">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>

      <div className="text-sm text-gray-600">
        <div><b>Payer:</b> {customer.name}</div>
        <div><b>Email:</b> {customer.email}</div>
        <div><b>Phone:</b> {customer.phone}</div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} disabled={loading} className="flex-1">
          Back
        </Button>
        <Button
          onClick={handlePay}
          disabled={loading}
          className="flex-1 bg-orange-500 hover:bg-orange-600"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing…
            </>
          ) : (
            'Pay Now'
          )}
        </Button>
      </div>
    </div>
  )
}
