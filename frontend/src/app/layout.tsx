import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/app/styles/globals.css"
// app/layout.tsx
// slick carousel styles (must be in the root layout)
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import WhatsappLive from "@/components/whatsapp-logo/WhatsappLive";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MyProductiveSpace",
  description: "MyProductiveSpace is a prodcutivity co-working space in Kovan, Singapore.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="mx-auto">
          {children}
          <WhatsappLive />
          
        </div>
        {/* {children} */}

      </body>
    </html>
  );
}
