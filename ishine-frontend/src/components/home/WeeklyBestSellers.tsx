"use client";
import { useState, useEffect, memo } from "react";
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/store/useCartStore';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

type TabId = 'lcds' | 'tools' | 'accessories';

const tabs: { id: TabId, label: string, heading: string, queryParam: string }[] = [
    { id: 'lcds', label: 'Best Selling LCDs', heading: 'Wholesale LCDs & Screens', queryParam: 'lcd-screens' },
    { id: 'tools', label: 'Professional Tools', heading: 'Professional Repair Tools', queryParam: 'tools-supplies' },
    { id: 'accessories', label: 'Premium Accessories', heading: 'High-End Accessories & Retail', queryParam: 'accessories' }
];

const WeeklyBestSellers = memo(() => {
    const [products, setProducts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<TabId>('lcds');
    const addToCart = useCartStore(state => state.addToCart);

    useEffect(() => {
        const fetchWeeklySellers = async () => {
            setIsLoading(true);
            try {
                const currentTabConfig = tabs.find(t => t.id === activeTab);
                const querySlug = currentTabConfig ? currentTabConfig.queryParam : 'lcd-screens';

                // Fetch products based on activeTab
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products?category=${querySlug}&limit=10`);
                const data = await res.json();

                const raw = Array.isArray(data) ? data : (data.products || []);

                const mapped = raw.slice(0, 5).map((p: any, i: number) => {
                    const brandName = (p.brand && typeof p.brand === 'object') ? p.brand.name : (p.brand || "iShine");
                    let image = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : (p.images ? (typeof p.images === 'string' && p.images.startsWith('[') ? JSON.parse(p.images)[0] : p.images) : "");
                    if (image && image.startsWith('/uploads/')) {
                        image = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${image}`;
                    }
                    return {
                        id: p.id,
                        cat: brandName + " Parts",
                        name: p.name,
                        price: parseFloat(p.wholesalePrice),
                        priceStr: `$${p.wholesalePrice}`,
                        hiddenMd: i === 4,
                        sku: p.sku,
                        img: image
                    };
                });
                setProducts(mapped);
            } catch (error) {
                setProducts([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchWeeklySellers();
    }, [activeTab]);

    const handleAddToCart = (e: React.MouseEvent, p: any) => {
        e.preventDefault();
        addToCart({
            id: p.id || String(Math.random()),
            name: p.name,
            price: p.price,
            image: p.img,
            quantity: 1,
            sku: p.sku
        });
    };

    if (!products) return null;

    const currentTab = tabs.find(t => t.id === activeTab);

    return (
        <div className="container mx-auto px-4 py-16 md:py-24">
            <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-10">
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight transition-all duration-300">
                    {currentTab?.heading}
                </h2>
                <div className="flex gap-6 mt-6 md:mt-0 border-b border-gray-200 w-full md:w-auto overflow-x-auto">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`pb-3 whitespace-nowrap transition-colors duration-300 font-semibold cursor-pointer ${activeTab === tab.id
                                ? 'text-[#2ea4d5] border-b-2 border-[#2ea4d5]'
                                : 'text-gray-500 hover:text-gray-800'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="grid grid-cols-2 lg:grid-cols-5 gap-6 md:gap-8"
                >
                    {isLoading ? (
                        [...Array(5)].map((_, i) => (
                            <div key={i} className={`border border-slate-100 rounded-2xl p-4 bg-white h-[320px] flex flex-col animate-pulse ${i > 3 ? 'hidden lg:flex' : ''}`}>
                                <div className="h-44 bg-slate-100 rounded-xl mb-5 w-full"></div>
                                <div className="h-3 bg-slate-100 w-1/3 mb-2 rounded"></div>
                                <div className="h-4 bg-slate-200 w-3/4 mb-4 rounded"></div>
                                <div className="mt-auto h-10 w-full bg-slate-100 rounded-xl"></div>
                            </div>
                        ))
                    ) : (
                        products?.map((p, i) => (
                            <Link href={`/shop/${p.id || '1'}`} key={i} className={`border border-slate-100 rounded-2xl p-4 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 bg-white flex flex-col group ${p.hiddenMd ? 'hidden lg:flex' : 'flex'}`}>
                                <div className="h-44 bg-slate-50 rounded-xl mb-5 flex items-center justify-center p-4 relative overflow-hidden shrink-0 text-slate-400">
                                    <Image
                                        src={p.img || '/placeholder.png'}
                                        alt={`iShine Wireless ${p.name}`}
                                        fill
                                        className="object-contain mix-blend-multiply transition-transform duration-700 group-hover:scale-110"
                                        loading="lazy"
                                    />
                                </div>
                                <div className="flex flex-col flex-1">
                                    <p className="text-sm font-medium text-slate-500 mb-1.5">{p.cat}</p>
                                    <h3 className="font-bold text-slate-800 mb-3 truncate group-hover:text-brand transition-colors text-lg">{p.name}</h3>
                                    <div className="mt-auto">
                                        <div className="flex items-center justify-between mb-5">
                                            <div className="text-2xl font-extrabold text-brand">{p.priceStr}</div>
                                        </div>
                                        <button
                                            onClick={(e) => handleAddToCart(e, p)}
                                            className="w-full border border-slate-200 text-brand font-bold py-2.5 rounded-xl hover:bg-brand hover:text-white transition-all duration-300 shadow-sm"
                                        >
                                            Add to Cart
                                        </button>
                                    </div>
                                </div>
                            </Link>
                        ))
                    )}
                </motion.div>
            </AnimatePresence>
        </div >
    );
});

export default WeeklyBestSellers;
