'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, Calendar, Users, Bed, CreditCard } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { FooterSection } from '@/components/landing-page-sections/FooterSection';

export default function HostelPage() {
  const params = useParams();
  const router = useRouter();
  const [bookingDetails, setBookingDetails] = useState<any>(null);
  
  useEffect(() => {
    // Get booking details from localStorage
    const storedDetails = localStorage.getItem('booking_details');
    if (storedDetails) {
      try {
        setBookingDetails(JSON.parse(storedDetails));
      } catch (error) {
        console.error('Error parsing booking details:', error);
      }
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container max-w-5xl mx-auto px-4 py-8">
        <Card className="w-full max-w-3xl mx-auto mt-12">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Hostel Details</CardTitle>
            <CardDescription>Hostel ID: {params.id}</CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {bookingDetails ? (
              <div className="space-y-4">
                <div className="p-6 bg-gray-50 rounded-lg space-y-4">
                  <div className="flex items-center">
                    <Building className="h-5 w-5 mr-3 text-gray-600" />
                    <span className="font-medium">Hostel Name:</span>
                    <span className="ml-2">{bookingDetails.hostel_name}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 mr-3 text-gray-600" />
                    <span className="font-medium">Check-in:</span>
                    <span className="ml-2">{bookingDetails.check_in}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 mr-3 text-gray-600" />
                    <span className="font-medium">Check-out:</span>
                    <span className="ml-2">{bookingDetails.check_out}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Users className="h-5 w-5 mr-3 text-gray-600" />
                    <span className="font-medium">Guests:</span>
                    <span className="ml-2">{bookingDetails.guests}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Bed className="h-5 w-5 mr-3 text-gray-600" />
                    <span className="font-medium">Room Type:</span>
                    <span className="ml-2">{bookingDetails.room_type}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <CreditCard className="h-5 w-5 mr-3 text-gray-600" />
                    <span className="font-medium">Total Price:</span>
                    <span className="ml-2">${bookingDetails.total_price.toFixed(2)}</span>
                  </div>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <p className="text-green-700 font-medium">Your booking has been confirmed and payment has been processed successfully!</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading hostel details...</p>
              </div>
            )}
          </CardContent>
          
          <CardFooter className="flex justify-center">
            <Button 
              onClick={() => router.push('/')}
              className="bg-orange-500 hover:bg-orange-600"
            >
              Return to Home
            </Button>
          </CardFooter>
        </Card>
      </main>
      
      <FooterSection />
    </div>
  );
}