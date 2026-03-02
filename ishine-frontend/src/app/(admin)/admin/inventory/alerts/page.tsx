'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';

export default function LowStockAlertsPage() {
    const { token } = useAuthStore();
    const [products, setProducts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchLowStock = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/products?limit=50&page=1', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    const items = Array.isArray(data) ? data : (data.products || []);
                    setProducts(items.filter((p: any) => p.stock <= (p.lowStockAlert || 5)));
                }
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        };
        if (token) fetchLowStock();
    }, [token]);

    return (
        <div className="space-y-6 pb-20">
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                    <span className="material-symbols-outlined text-amber-500">notification_important</span>
                    Low Stock Alerts
                </h1>
                <p className="text-slate-500 mt-1">{isLoading ? 'Scanning inventory...' : `${products.length} products below alert threshold.`}</p>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0B4182]"></div>
                </div>
            ) : products.length === 0 ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-12 text-center">
                    <span className="material-symbols-outlined text-5xl text-emerald-400">check_circle</span>
                    <h3 className="font-bold text-emerald-800 mt-2 text-lg">All stock levels are healthy!</h3>
                    <p className="text-emerald-600 text-sm mt-1">No products below the alert threshold.</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-amber-50 border-b border-amber-100 text-xs font-black text-amber-700 uppercase tracking-widest">
                            <tr>
                                <th className="px-6 py-4">Product</th>
                                <th className="px-6 py-4">SKU</th>
                                <th className="px-6 py-4">Stock</th>
                                <th className="px-6 py-4">Threshold</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {products.map((p) => (
                                <tr key={p.id} className="hover:bg-amber-50/30">
                                    <td className="px-6 py-4 font-semibold text-slate-800">{p.name}</td>
                                    <td className="px-6 py-4 font-mono text-xs text-[#0B4182] font-bold">{p.sku}</td>
                                    <td className="px-6 py-4">
                                        <span className="bg-red-100 text-red-700 font-black px-3 py-1 rounded-full text-xs border border-red-200">{p.stock} units</span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 font-semibold">{p.lowStockAlert || 5}</td>
                                    <td className="px-6 py-4 text-right">
                                        <Link href={`/admin/products/${p.id}`} className="text-[#0B4182] hover:underline font-bold text-xs">Restock →</Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
