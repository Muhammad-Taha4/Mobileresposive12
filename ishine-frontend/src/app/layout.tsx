import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Footer from "@/components/layout/Footer";
import AddToCartModal from "@/components/cart/AddToCartModal";
import { AuthProvider } from "@/context/AuthContext";
import AppToaster from "@/components/layout/AppToaster";
import SarahChatbot from "@/components/layout/SarahChatbot";
import ResponsiveMainContainer from "@/components/layout/ResponsiveMainContainer";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "iShine Wireless",
  description: "Wholesale Product Listing - iShine Wireless",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}>
        <AuthProvider>
          <AnnouncementBar />
          <Navbar />
          <main className="flex-grow">
            <ResponsiveMainContainer>{children}</ResponsiveMainContainer>
          </main>
          <Footer />
          <AddToCartModal />
          <AppToaster />
          <SarahChatbot />
        </AuthProvider>

      </body>
    </html>
  );
}
