"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

// ... (Aapke imports aur interface same rahenge) ...

interface ProductCardProps {
    id?: string;
    title?: string;
    brand?: string;
    price?: number | string;
    badge?: string;
    imageSrc?: string;
    oldPrice?: number | string;
    isSelected?: boolean;
    onSelectChange?: (id: string, selected: boolean) => void;
    stockStatus?: string;
    stockCount?: string;
    badgeColor?: "purple" | "green" | "blue" | "red";
    sku?: string;
}

const ProductCard = React.memo(({
    id = "1",
    title = "iPhone 14 Pro Max OLED Assembly Replacement",
    brand = "Apple - iPhone 14 Pro Max",
    price = 210.00,
    badge = "OEM Refurb",
    imageSrc = "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=800&q=80",
    oldPrice,
    sku,
}: ProductCardProps) => {
    const [quantity, setQuantity] = useState(1);

    return (
        <div className="group relative flex flex-row overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all h-[170px] w-full">

            {/* LEFT SIDE: Fixed width image box */}
            <Link href={`/shop/${id}`} className="relative w-36 bg-slate-50 p-3 shrink-0 flex items-center justify-center border-r border-gray-100 block">
                {badge && (
                    <div className="absolute top-0 left-0 z-10">
                        <span className="bg-[#38BDF8] text-white text-[10px] font-bold px-2 py-1 rounded-br-lg shadow-sm">
                            {badge}
                        </span>
                    </div>
                )}
                <div className="relative w-full h-full transition-transform duration-500 group-hover:scale-110">
                    <Image
                        className="object-contain mix-blend-multiply"
                        alt={title}
                        src={imageSrc}
                        fill
                        sizes="150px"
                    />
                </div>
            </Link>

            {/* RIGHT SIDE: Content Area */}
            <div className="flex flex-1 flex-col p-4 justify-between bg-white overflow-hidden">

                <div>
                    <Link href={`/shop/${id}`}>
                        <h3 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                            {title}
                        </h3>
                    </Link>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                        {brand || "Premium Quality Replacement Part"}
                    </p>
                </div>

                <div className="flex items-end justify-between mt-auto pt-2">
                    <div className="flex flex-col">
                        <span className="text-xl font-extrabold text-[#0B4182]">
                            ${typeof price === 'number' ? price.toFixed(2) : parseFloat(price as string).toFixed(2)}
                        </span>
                        {oldPrice && (
                            <span className="text-[11px] font-medium text-slate-400 line-through">
                                ${typeof oldPrice === 'number' ? oldPrice.toFixed(2) : parseFloat(oldPrice as string).toFixed(2)}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="number"
                            min="1"
                            value={quantity}
                            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-10 h-8 border border-gray-300 rounded-md text-center text-sm font-bold focus:outline-none"
                        />
                        <button
                            className="h-8 w-8 flex items-center justify-center rounded-md border border-[#0B4182]/30 text-[#0B4182] hover:bg-[#0B4182] hover:text-white transition-colors"
                        >
                            <span className="material-symbols-outlined text-[18px]">shopping_cart</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;