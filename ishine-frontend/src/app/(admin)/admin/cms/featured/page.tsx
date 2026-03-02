'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';
import { Star, Search, CheckCircle2, Circle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

export default function FeaturedProductsPage() {
    const { token } = useAuthStore();
    const [products, setProducts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isUpdating, setIsUpdating] = useState<number | null>(null);

    const fetchProducts = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/admin/products?limit=100`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setProducts(data.products || data);
            }
        } catch (e) {
            toast.error('Could not sync product inventory');
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const toggleFeatured = async (productId: number, currentState: boolean) => {
        setIsUpdating(productId);
        try {
            const res = await fetch(`${API_URL}/api/admin/cms/featured/${productId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ isFeatured: !currentState })
            });
            if (res.ok) {
                toast.success(currentState ? 'Removed from Featured' : 'Pinned to Featured!');
                setProducts(prev => prev.map(p => p.id === productId ? { ...p, isFeatured: !currentState } : p));
            }
        } catch {
            toast.error('Sync failed');
        } finally {
            setIsUpdating(null);
        }
    };

    const featuredCount = products.filter(p => p.isFeatured).length;
    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6 pb-20">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                        <Star className="text-amber-500 fill-amber-500" size={24} />
                        Featured Products Manager
                    </h1>
                    <p className="text-slate-500 mt-1 font-medium">Pin high-performance hardware to the Homepage spotlight.</p>
                </div>
                <div className="bg-amber-50 border border-amber-100 px-4 py-2 rounded-xl">
                    <span className="text-xs font-black text-amber-700 uppercase tracking-widest">Active Pins: {featuredCount}</span>
                </div>
            </div>

            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                    type="text"
                    placeholder="Search inventory by name or SKU..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:border-[#0B4182] font-medium shadow-sm"
                />
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-separate border-spacing-0">
                        <thead>
                            <tr className="bg-slate-50/50 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                <th className="px-6 py-4 border-b border-slate-100">Product Identity</th>
                                <th className="px-6 py-4 border-b border-slate-100">Price</th>
                                <th className="px-6 py-4 border-b border-slate-100">Stock</th>
                                <th className="px-6 py-4 border-b border-slate-100 text-center">Featured Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {isLoading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-6 py-4"><div className="h-10 w-48 bg-slate-50 rounded-lg" /></td>
                                        <td colSpan={3} className="px-6 py-4"><div className="h-4 w-full bg-slate-50 rounded" /></td>
                                    </tr>
                                ))
                            ) : filteredProducts.length === 0 ? (
                                <tr><td colSpan={4} className="px-6 py-20 text-center text-slate-400 font-bold italic">No products matched your search.</td></tr>
                            ) : filteredProducts.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                                                {p.images?.[0] && <img src={p.images[0].startsWith('/') ? `${API_URL}${p.images[0]}` : p.images[0]} className="w-full h-full object-contain p-1" alt="" />}
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-900 line-clamp-1">{p.name}</div>
                                                <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{p.sku}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-mono font-black text-slate-900">${Number(p.wholesalePrice).toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`font-bold text-xs ${p.stock < 10 ? 'text-red-600' : 'text-slate-600'}`}>{p.stock} Units</span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            onClick={() => toggleFeatured(p.id, !!p.isFeatured)}
                                            disabled={isUpdating === p.id}
                                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition shadow-sm ${p.isFeatured
                                                    ? 'bg-amber-500 text-white shadow-amber-200'
                                                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                                }`}
                                        >
                                            {isUpdating === p.id ? (
                                                <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                            ) : p.isFeatured ? (
                                                <CheckCircle2 size={14} />
                                            ) : (
                                                <Circle size={14} />
                                            )}
                                            {p.isFeatured ? 'Featured' : 'Pin to Home'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
