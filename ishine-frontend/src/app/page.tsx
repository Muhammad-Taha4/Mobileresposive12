"use client";

import Link from "next/link";
import dynamic from 'next/dynamic';
const Hero = dynamic(() => import("@/components/home/Hero"), { ssr: false });
const BrandsMarquee = dynamic(() => import("@/components/home/BrandsMarquee"), { ssr: false });
import ErrorBoundary from "@/components/layout/ErrorBoundary";
import { Suspense } from 'react';

const ShopByCategory = dynamic(() => import("@/components/home/ShopByCategory"), {
  loading: () => <div className="h-40 animate-pulse bg-gray-100 rounded-xl" />
});
const TopSelling = dynamic(() => import("@/components/home/TopSelling"));
const WeeklyBestSellers = dynamic(() => import("@/components/home/WeeklyBestSellers"));
const DiscountedProducts = dynamic(() => import("@/components/home/DiscountedProducts"));
const DarkPromoBanner = dynamic(() => import("@/components/home/DarkPromoBanner"));
const ScrollReveal = dynamic(() => import("@/components/layout/ScrollReveal"), { ssr: false });

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-background-light">
      <ErrorBoundary>
        <Suspense fallback={<div className="h-[400px] bg-slate-100 animate-pulse rounded-[2.5rem]" />}>
          <Hero />
        </Suspense>

        <div className="space-y-12 mt-8 md:space-y-16 md:mt-12">
          {/* Infinite Brand Marquee */}
          <ScrollReveal delay={100}>
            <Suspense fallback={<div className="h-20 animate-pulse bg-white" />}>
              <BrandsMarquee />
            </Suspense>
          </ScrollReveal>

          {/* Top Selling Mobile Parts */}
          <ScrollReveal delay={100}>
            <TopSelling />
          </ScrollReveal>

          {/* Promo Banners as Main Categories Navigation */}
          <ScrollReveal delay={100}>
            <ShopByCategory />
          </ScrollReveal>

          {/* Products With Discounts */}
          <ScrollReveal delay={100}>
            <DiscountedProducts />
          </ScrollReveal>

          {/* Dark Promo Banner */}
          <ScrollReveal delay={100}>
            <DarkPromoBanner />
          </ScrollReveal>

          {/* Weekly Best Sellers */}
          <ScrollReveal delay={100}>
            <WeeklyBestSellers />
          </ScrollReveal>
        </div>
      </ErrorBoundary>
    </main>
  );
}
