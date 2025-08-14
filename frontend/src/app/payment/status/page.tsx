'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2, CheckCircle, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export default function PaymentStatusPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState<'success' | 'failure' | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  useEffect(() => {
    const paymentId = searchParams.get('payment_id')
    const reference = searchParams.get('reference')
    const statusParam = searchParams.get('status')
    
    console.log('Payment status page loaded with params:', {
      paymentId,
      reference,
      statusParam,
      allParams: Object.fromEntries(searchParams.entries())
    })
    
    // For mock payment gateway, we'll always consider it successful
    if (process.env.NEXT_PUBLIC_USE_MOCKS === 'true') {
      console.log('Using mock payment flow - setting status to success')
      setStatus('success')
      setLoading(false)
      return
    }
    
    if (!paymentId) {
      setStatus('failure')
      setError('Invalid payment information')
      setLoading(false)
      return
    }
    
    // Set initial status based on URL parameters
    if (statusParam === 'completed') {
      setStatus('success')
      setLoading(false)
    } else if (statusParam === 'failed' || statusParam === 'expired' || statusParam === 'canceled') {
      setStatus('failure')
      setError(statusParam === 'expired' ? 'Payment expired' : 'Payment was not completed')
      setLoading(false)
    } else {
      // If status is not in URL, check payment status from our API
      checkPaymentStatus(paymentId)
    }
  }, [searchParams])
  
  const checkPaymentStatus = async (paymentId: string) => {
    try {
      const response = await fetch(`/api/payment/status?payment_id=${paymentId}`, {
        method: 'GET',
      })
      
      // Safely parse the JSON response
      let data
      try {
        data = await response.json()
      } catch (jsonError) {
        console.error('Invalid JSON response from status API:', jsonError)
        throw new Error('The payment service returned an invalid response. Please try again later.')
      }
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to check payment status')
      }
      
      if (data.status === 'completed') {
        setStatus('success')
      } else {
        setStatus('failure')
        setError(data.status === 'expired' ? 'Payment expired' : 'Payment was not completed')
      }
    } catch (err: any) {
      console.error('Error checking payment status:', err)
      setStatus('failure')
      setError(err.message || 'An error occurred while checking payment status')
    } finally {
      setLoading(false)
    }
  }
  
  const handleGoHome = () => {
    router.push('/')
  }
  
  const handleGoToAccount = () => {
    router.push('/dashboard')
  }
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-4">
        <Loader2 className="h-12 w-12 animate-spin text-orange-500 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Checking Payment Status</h2>
        <p className="text-gray-600">Please wait while we verify your payment...</p>
      </div>
    )
  }
  
  return (
    <div className="flex justify-center items-center min-h-[70vh] p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center">
            {status === 'success' ? (
              <>
                <CheckCircle className="h-6 w-6 text-green-500 mr-2" />
                Payment Successful
              </>
            ) : (
              <>
                <XCircle className="h-6 w-6 text-red-500 mr-2" />
                Payment Failed
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {status === 'success' ? (
            <p className="text-gray-700">
              Thank you for your payment. Your transaction has been completed successfully.
              You will receive a confirmation email shortly.
            </p>
          ) : (
            <p className="text-gray-700">
              {error || 'Your payment could not be processed. Please try again or contact support if the issue persists.'}
            </p>
          )}
        </CardContent>
        <CardFooter className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={handleGoHome} 
            className="flex-1"
          >
            Go Home
          </Button>
          {status === 'success' && (
            <Button 
              onClick={handleGoToAccount} 
              className="flex-1 bg-orange-500 hover:bg-orange-600"
            >
              My Account
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}