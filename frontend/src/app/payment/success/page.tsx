'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { FooterSection } from '@/components/landing-page-sections/FooterSection';

export default function PaymentSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [paymentDetails, setPaymentDetails] = useState<any>(null);
  
  // Get payment details from URL parameters and localStorage
  useEffect(() => {
    const reference = searchParams.get('reference') || searchParams.get('reference_number');
    const paymentId = searchParams.get('payment_id');
    const status = searchParams.get('status');
    
    // Get booking details from localStorage
    let bookingDetails = null;
    try {
      const storedDetails = localStorage.getItem('booking_details');
      if (storedDetails) {
        bookingDetails = JSON.parse(storedDetails);
      }
    } catch (error) {
      console.error('Error parsing booking details:', error);
    }
    
    if (reference || paymentId) {
      setPaymentDetails({
        reference,
        paymentId,
        status: status || 'completed',
        timestamp: new Date().toLocaleString(),
        bookingDetails
      });
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container max-w-5xl mx-auto px-4 py-8">
        <Card className="w-full max-w-md mx-auto mt-12">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <CardTitle className="text-2xl font-bold">Payment Successful!</CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {paymentDetails ? (
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Reference:</span>
                    <span className="font-medium">{paymentDetails.reference || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment ID:</span>
                    <span className="font-medium">{paymentDetails.paymentId || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className="font-medium text-green-600">{paymentDetails.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-medium">{paymentDetails.timestamp}</span>
                  </div>
                </div>
                
                {paymentDetails.bookingDetails && (
                  <div className="p-4 bg-blue-50 rounded-lg space-y-2 border border-blue-200">
                    <h3 className="font-medium text-blue-800 mb-2">Booking Details</h3>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Hostel:</span>
                      <span className="font-medium">{paymentDetails.bookingDetails.hostel_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Check-in:</span>
                      <span className="font-medium">{paymentDetails.bookingDetails.check_in}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Check-out:</span>
                      <span className="font-medium">{paymentDetails.bookingDetails.check_out}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Room Type:</span>
                      <span className="font-medium">{paymentDetails.bookingDetails.room_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amount:</span>
                      <span className="font-medium">${paymentDetails.bookingDetails.total_price.toFixed(2)}</span>
                    </div>
                  </div>
                )}
                
                <p className="text-center text-gray-600">
                  Thank you for your payment. Your booking has been confirmed.
                </p>
                
                <div className="flex justify-center space-x-4 mt-6">
                  <Link href="/" className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors">
                    Return to Home
                  </Link>
                  {paymentDetails.bookingDetails?.hostel_id && (
                    <Link 
                      href={`/hostel/${paymentDetails.bookingDetails.hostel_id}`} 
                      className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      View Hostel
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-center text-gray-600">
                Loading payment details...
              </p>
            )}
            
            <div className="flex justify-center pt-4">
              <Button 
                onClick={() => router.push('/')}
                className="bg-orange-500 hover:bg-orange-600"
              >
                Return to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <FooterSection />
    </div>
  );
}