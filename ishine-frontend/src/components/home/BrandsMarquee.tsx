"use client";

import React, { useEffect, useState, memo } from 'react';
import Link from 'next/link';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

export default function BrandsMarquee() {
    const [brands, setBrands] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchBrands = async () => {
            try {
                const res = await fetch(`${API}/api/brands`);
                if (res.ok) {
                    const data = await res.json();
                    setBrands(data.filter((b: any) => b.isActive));
                }
            } catch (err) {
                console.error("Brands fetch failed", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchBrands();
    }, []);

    // Yahan har brand ka original official color set kar diya hai
    const defaultBrands = [
        { name: "Google", slug: "google", color: "#4285F4" },   // Google Blue
        { name: "SAMSUNG", slug: "samsung", color: "#034EA2" }, // Samsung Blue
        { name: "Apple", slug: "apple", color: "#555555" },     // Apple Gray
        { name: "motorola", slug: "motorola", color: "#001321" }, // Motorola Navy
        { name: "ONEPLUS", slug: "oneplus", color: "#F5010C" },  // OnePlus Red
        { name: "xiaomi", slug: "xiaomi", color: "#FF6700" },   // Xiaomi Orange
        { name: "HUAWEI", slug: "huawei", color: "#FF0000" },   // Huawei Red
        { name: "NOKIA", slug: "nokia", color: "#124191" },     // Nokia Blue
    ];

    const displayBrands = (brands.length > 0) ? brands : (isLoading ? [] : defaultBrands);

    const BrandItem = memo(({ brand }: { brand: any }) => {
        const [imgError, setImgError] = useState(false);

        const logoSrc = brand.logo
            ? (brand.logo.startsWith('/') ? `${API}${brand.logo}` : brand.logo)
            : `/images/brands/${brand.slug?.toLowerCase() || brand.name.toLowerCase()}.svg`;

        return (
            <Link
                href={`/shop?brand=${encodeURIComponent(brand.slug || brand.name)}`}
                className="mx-12 px-2 h-14 flex items-center shrink-0 transition-all opacity-100 group"
            >
                {/* Agar image public folder mein colored wali hai toh wo ayegi */}
                {!imgError ? (
                    <img
                        src={logoSrc}
                        alt={brand.name}
                        className="h-10 w-auto object-contain transition-transform group-hover:scale-110"
                        style={{ filter: 'none' }} // Ensure no filters applied
                        onError={() => setImgError(true)}
                    />
                ) : (
                    // Fallback: Agar image nahi hai, toh makhsoos brand color wala text
                    <span
                        className="text-2xl font-black tracking-tighter uppercase"
                        style={{ color: brand.color || '#333' }}
                    >
                        {brand.name}
                    </span>
                )}
            </Link>
        );
    });

    return (
        <div className="overflow-hidden w-full bg-white py-12 border-y border-gray-100 flex items-center">
            <div className="flex items-center w-max animate-marquee">
                {displayBrands.map((brand, i) => (
                    <BrandItem key={i} brand={brand} />
                ))}
                {/* Clone for Infinite Loop */}
                {displayBrands.map((brand, i) => (
                    <BrandItem key={`dup-${i}`} brand={brand} />
                ))}
            </div>
        </div>
    );
}