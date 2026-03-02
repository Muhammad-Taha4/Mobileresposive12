'use client';

import React, { useEffect, useState, memo } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

const CategoryCard = memo(({ category }: { category: any }) => {
    // Map category names to high-quality fallback icons if database image is missing
    const getFallbackIcon = (name: string) => {
        const lowerName = name.toLowerCase();
        if (lowerName.includes('display') || lowerName.includes('screen')) return '/assets/B1255519-1-400x400.webp';
        if (lowerName.includes('tool')) return '/assets/6092C-Professional-Precision-70-in-1-Multifunction-Screwdriver-Set-in-lahore.webp';
        if (lowerName.includes('batter')) return '/assets/B1083502-1-400x400-1.webp';
        if (lowerName.includes('housing') || lowerName.includes('access')) return '/assets/B1288001-1-400x400-1.webp';
        return '/assets/B1255519-1-400x400.webp'; // Default generic icon
    };

    const imgSrc = (category.image && category.image.startsWith('/uploads/'))
        ? `${API}${category.image}`
        : (category.image || getFallbackIcon(category.name));

    return (
        <Link
            href={`/shop?category=${encodeURIComponent(category.slug)}`}
            className="w-full bg-white rounded-2xl hover:shadow-xl hover:-translate-y-1 transition-all duration-500 p-6 md:p-8 flex flex-col items-center justify-center cursor-pointer group border border-slate-100"
        >
            <div className="w-full h-32 md:h-40 mb-6 relative flex items-center justify-center">
                <Image
                    src={imgSrc}
                    alt={category.name}
                    fill
                    className="object-contain group-hover:scale-110 transition-transform duration-500"
                    unoptimized
                />
            </div>
            <h3 className="font-black text-slate-800 text-center uppercase tracking-tight text-sm">{category.name}</h3>
            <div className="mt-2 h-1 w-0 group-hover:w-12 bg-[#0B4182] transition-all duration-300 rounded-full" />
        </Link>
    );
});

CategoryCard.displayName = 'CategoryCard';

const ShopByCategory = () => {
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const fetchCategories = async () => {
            try {
                const res = await fetch(`${API}/api/categories`);
                if (res.ok) {
                    const data = await res.json();
                    // Show top-level categories only
                    setCategories(data.filter((c: any) => !c.parentId && c.isActive));
                }
            } catch (err) {
                console.error("Categories fetch failed", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    // Default categories if none exist in DB (using original high-quality assets)
    const defaultCategories = [
        { id: 'd1', name: 'iPhone Displays', slug: 'Apple', image: '/assets/B1255519-1-400x400.webp' },
        { id: 'd2', name: 'Professional Tools', slug: 'Tools & Supplies', image: '/assets/6092C-Professional-Precision-70-in-1-Multifunction-Screwdriver-Set-in-lahore.webp' },
        { id: 'd3', name: 'Batteries', slug: 'Batteries', image: '/assets/B1083502-1-400x400-1.webp' },
        { id: 'd4', name: 'Premium Accessories', slug: 'Accessories', image: '/assets/B1288001-1-400x400-1.webp' },
    ];

    const displayCategories = categories.length > 0 ? categories : (loading ? [] : defaultCategories);

    if (!mounted || (loading && categories.length === 0)) return (
        <section className="py-16 bg-gray-50 border-y border-slate-100 min-h-[350px]">
            <div className="container mx-auto px-4 flex gap-6 overflow-hidden">
                {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="flex-shrink-0 w-[240px] h-[300px] bg-slate-100 animate-pulse rounded-2xl" />
                ))}
            </div>
        </section>
    );

    const duplicatedCategories = [...displayCategories, ...displayCategories, ...displayCategories];

    return (
        <section className="py-16 bg-gray-50 overflow-hidden border-y border-slate-100 min-h-[350px]">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
                    <div>
                        <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Inventory Segments</h2>
                        <p className="text-slate-500 mt-2 font-medium">Browse our state-of-the-art catalog by hardware category.</p>
                    </div>
                </div>

                <div className="relative">
                    {/* Desktop: Horizontal Scroll / Mobile: Stacked Grid */}
                    <div className="hidden md:flex gap-8 animate-scroll-rtl hover:[animation-play-state:paused]" style={{ width: 'max-content' }}>
                        {duplicatedCategories.map((category, index) => (
                            <CategoryCard key={`${category.id || category.slug}-${index}`} category={category} />
                        ))}
                    </div>

                    <div className="md:hidden grid grid-cols-2 gap-4">
                        {displayCategories.map((category) => (
                            <div key={category.id || category.slug} className="w-full">
                                <CategoryCard category={category} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default memo(ShopByCategory);
