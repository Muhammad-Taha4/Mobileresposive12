"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

export default function Hero() {
    const [banners, setBanners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const fetchBanners = async () => {
            try {
                // Fetch position 1 (Hero Slider)
                const res = await fetch(`${API}/api/admin/banners?position=1`);
                if (res.ok) {
                    const data = await res.json();
                    setBanners(data.filter((b: any) => b.isActive));
                }
            } catch (error) {
                console.error("Hero Banner Fetch Failed:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBanners();
    }, []);

    const defaultSlides = [
        {
            id: 'd1',
            imageUrl: "/images/banners/banner1.jpeg",
            title: "Next-Gen Mobile Solutions",
            subtitle: "Quality screens, batteries, and professional tools for repair experts.",
            buttonText: "Shop Now",
            linkUrl: "/shop"
        },
        {
            id: 'd2',
            imageUrl: "/images/banners/banner2.jpeg",
            title: "Wholesale Excellence",
            subtitle: "Global sourcing for the most reliable inventory in the industry.",
            buttonText: "Wholesale Info",
            linkUrl: "/shop"
        },
        {
            id: 'd3',
            imageUrl: "/images/banners/bannner3.jpeg",
            title: "Tools for Pros",
            subtitle: "Precision engineering for the most delicate mobile repairs.",
            buttonText: "View Tools",
            linkUrl: "/shop?category=Tools"
        }
    ];

    const displayBanners = banners.length > 0 ? banners : defaultSlides;

    if (!mounted) return null;

    if (loading) return (
        <div className="max-w-7xl mx-auto px-4 mt-8 mb-6 sm:mb-10 min-h-[400px] md:min-h-[600px]">
            <div className="rounded-[2.5rem] bg-slate-100 animate-pulse h-[400px] md:h-[600px] w-full flex items-center px-16">
                <div className="space-y-4 max-w-xl">
                    <div className="h-4 w-32 bg-slate-200 rounded-full" />
                    <div className="h-12 w-full bg-slate-200 rounded-2xl" />
                    <div className="h-6 w-3/4 bg-slate-200 rounded-xl" />
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 mt-8 mb-6 sm:mb-10">
            <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-200/50 bg-slate-100 relative h-[400px] md:h-[600px] w-full aspect-[21/9]">
                <Swiper
                    modules={[Autoplay, Pagination, EffectFade]}
                    effect="fade"
                    autoplay={{
                        delay: 5000,
                        disableOnInteraction: false,
                    }}
                    pagination={{
                        clickable: true,
                        bulletClass: 'swiper-pagination-bullet !bg-white/50 !h-1.5 !w-1.5 transition-all duration-300',
                        bulletActiveClass: '!bg-white !w-6 !rounded-full',
                    }}
                    loop={displayBanners.length > 1}
                    className="w-full h-full"
                >
                    {displayBanners.map((slide, index) => {
                        const imgSrc = slide.imageUrl?.startsWith('/uploads/') ? `${API}${slide.imageUrl}` : slide.imageUrl;
                        return (
                            <SwiperSlide key={slide.id || index}>
                                <div className="relative w-full h-full group">
                                    <Image
                                        src={imgSrc}
                                        alt={slide.title}
                                        fill
                                        priority={index === 0}
                                        unoptimized
                                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        onError={(e: any) => e.target.src = "/images/banners/banner1.jpeg"}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />

                                    <div className="absolute inset-0 flex items-center px-8 md:px-16">
                                        <div className="max-w-xl space-y-4">
                                            <div className="inline-block px-3 py-1 bg-[#0B4182] backdrop-blur-sm text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full">
                                                Premium Collection
                                            </div>
                                            <h2 className="text-2xl md:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight">
                                                {slide.title}
                                            </h2>
                                            <p className="text-slate-200 text-xs md:text-lg font-medium max-w-md leading-relaxed">
                                                {slide.subtitle}
                                            </p>
                                            <div className="pt-4 flex gap-4">
                                                <a href={slide.linkUrl || "/shop"} className="px-8 py-3 bg-white text-slate-900 font-bold rounded-full hover:bg-[#0B4182] hover:text-white transition-all duration-300 shadow-lg block">
                                                    {slide.buttonText || "Shop Now"}
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                        );
                    })}
                </Swiper>
            </div>
        </div>
    );
}
