// src/components/buy-pass/PaymentStep.tsx
'use client'

import { useState } from 'react'
import { CreditCard, Shield, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

type Props = {
  subtotal: number
  tax: number
  total: number
  paymentMethod: 'card' | 'paynow'
  onPaymentMethodChange: (v: 'card' | 'paynow') => void
  customer: { name: string; email: string; phone: string }
  order: {
    packageName: string
    quantity: number
    notes?: string
  }
  onBack: () => void
  onComplete: () => void
}

export default function PaymentStep({
  subtotal,
  tax,
  total,
  paymentMethod,
  onPaymentMethodChange,
  customer,
  order,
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
      console.log('Creating payment with details:', {
        amount: total,
        currency: 'SGD',
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
      })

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
          purpose: `Purchase of ${order.packageName} x${order.quantity}`,
          reference_number: `pass-${Date.now()}`,
        }),
      })

      console.log('Payment API response status:', response.status, response.statusText)
      
      // Check if response is valid JSON
      let data
      const responseText = await response.text()
      console.log('Response text from backend:', responseText.substring(0, 200) + '...')
      
      try {
        data = JSON.parse(responseText)
      } catch (jsonError) {
        console.error('Invalid JSON response:', jsonError)
        throw new Error('The payment service returned an invalid response. Please try again later.')
      }

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to create payment')
      }

      if (!data.payment_url) {
        throw new Error('No payment URL returned from payment service')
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
        console.log('Redirecting to payment URL:', data.payment_url)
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
        <CardHeader>
          <CardTitle className="flex items-center">
            <CreditCard className="w-5 h-5 mr-2" />
            Select Method
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={paymentMethod}
            onValueChange={(v: 'card' | 'paynow') => onPaymentMethodChange(v)}
          >
            <div className="flex items-center space-x-2 p-4 border rounded-lg">
              <RadioGroupItem value="card" id="card" />
              <label htmlFor="card" className="flex-1 cursor-pointer">
                <div className="flex items-center">
                  <CreditCard className="w-5 h-5 mr-2" />
                  <span>Credit/Debit Card</span>
                </div>
              </label>
            </div>
            <div className="flex items-center space-x-2 p-4 border rounded-lg mt-3">
              <RadioGroupItem value="paynow" id="paynow" />
              <label htmlFor="paynow" className="flex-1 cursor-pointer">
                <div className="flex items-center">
                  <Shield className="w-5 h-5 mr-2" />
                  <span>PayNow</span>
                </div>
              </label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Order & Billing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-sm text-gray-700">
            <div><b>Package:</b> {order.packageName}</div>
            <div><b>Quantity:</b> {order.quantity}</div>
          </div>
          <div className="text-sm text-gray-700">
            <div><b>Payer:</b> {customer.name}</div>
            <div><b>Email:</b> {customer.email}</div>
            <div><b>Phone:</b> {customer.phone}</div>
          </div>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>GST (9%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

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
