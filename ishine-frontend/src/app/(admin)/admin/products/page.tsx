'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';
import ProductForm from '@/components/admin/ProductForm';

const API_URL = ''; // Use proxy
const PAGE_SIZE = 50;

interface Product {
    id: number;
    name: string;
    sku: string;
    stock: number;
    wholesalePrice: number | string;
    isActive: boolean;
    images?: string[] | string;
    brand?: { name: string } | null;
    category?: { name: string } | null;
}

export default function AdminProductsPage() {
    const { token } = useAuthStore();
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [filterActive, setFilterActive] = useState<'all' | 'active' | 'archived'>('all');
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 400);
        return () => clearTimeout(t);
    }, [search]);

    const fetchProducts = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        try {
            const params = new URLSearchParams({ limit: String(PAGE_SIZE), page: String(page) });
            if (debouncedSearch) params.set('search', debouncedSearch);
            if (filterActive !== 'all') params.set('isActive', filterActive === 'active' ? 'true' : 'false');

            const res = await fetch(`/api/admin/products?${params.toString()}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to load products');

            const list = Array.isArray(data) ? data : data.products || [];
            setProducts(list);
            setTotalCount(data.total || list.length);
        } catch (error: any) {
            toast.error(error.message || 'Failed to fetch products');
        } finally {
            setIsLoading(false);
        }
    }, [token, debouncedSearch, page, filterActive]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleDelete = async (id: number) => {
        if (!window.confirm('Critical: Irreversible deletion of product from ERP database. Proceed?')) return;
        try {
            const res = await fetch(`/api/admin/products/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                toast.success('Product purged from database');
                fetchProducts();
            }
        } catch {
            toast.error('Deletion failure');
        }
    };

    const totalPages = Math.ceil(totalCount / PAGE_SIZE);

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        Inventory Engine
                        <span className="bg-blue-100 text-[#0B4182] px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest leading-none">Live</span>
                    </h1>
                    <p className="text-slate-500 mt-1 font-medium">{totalCount.toLocaleString()} products in operational database</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="w-full md:w-auto bg-[#0B4182] text-white font-black px-6 py-3 rounded-xl hover:bg-[#082f5e] transition shadow-xl shadow-blue-900/10 flex items-center justify-center gap-2"
                >
                    <span className="material-symbols-outlined">add_circle</span>
                    Broadcast New Product
                </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">search</span>
                    <input
                        type="text"
                        placeholder="Search product identifiers..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-2xl bg-white text-slate-800 font-medium focus:outline-none focus:border-[#0B4182] transition shadow-sm"
                    />
                </div>
                <div className="flex gap-1 bg-white border border-slate-200 rounded-2xl p-1 shadow-sm">
                    {(['all', 'active', 'archived'] as const).map((f) => (
                        <button key={f} onClick={() => { setFilterActive(f); setPage(1); }} className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition ${filterActive === f ? 'bg-[#0B4182] text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-separate border-spacing-0 min-w-[1200px]">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-6 py-4 sticky left-0 z-20 bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 shadow-[2px_0_5px_rgba(0,0,0,0.02)]">Product Identity</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">SKU</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">Category / Taxonomy</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">B2B Wholesale</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Stock Node</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Status</th>
                                <th className="px-6 py-4 sticky right-0 z-20 bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right shadow-[-2px_0_5px_rgba(0,0,0,0.02)]">Engine Operations</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 font-medium">
                            {isLoading ? (
                                Array.from({ length: 8 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-6 py-4 sticky left-0 bg-white"><div className="h-10 w-48 bg-slate-50 rounded-lg" /></td>
                                        <td colSpan={5} className="px-4 py-4"><div className="h-4 w-full bg-slate-50 rounded" /></td>
                                        <td className="px-6 py-4 sticky right-0 bg-white"><div className="h-8 w-16 bg-slate-50 rounded-lg ml-auto" /></td>
                                    </tr>
                                ))
                            ) : products.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-32 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <span className="material-symbols-outlined text-6xl text-slate-200">database_off</span>
                                            <div>
                                                <h3 className="text-xl font-black text-slate-800 tracking-tight">Zero Records Mapping</h3>
                                                <p className="text-sm text-slate-400 font-bold mt-1">Initialize the ERP database by broadcasting your first product.</p>
                                            </div>
                                            <button onClick={() => setIsCreateModalOpen(true)} className="px-8 py-2.5 bg-[#0B4182] text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg">Begin Initialization</button>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                (products as Product[]).map((p: Product) => (
                                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4 sticky left-0 z-10 bg-white group-hover:bg-slate-50/50 transition-colors shadow-[2px_0_5px_rgba(0,0,0,0.01)]">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 bg-slate-100 border border-slate-200 rounded-xl overflow-hidden shrink-0">
                                                    {Array.isArray(p.images) && p.images[0] ? (
                                                        <img src={p.images[0]} className="w-full h-full object-contain p-1" alt="" />
                                                    ) : typeof p.images === 'string' && p.images.startsWith('/') ? (
                                                        <img src={p.images} className="w-full h-full object-contain p-1" alt="" />
                                                    ) : null}
                                                </div>
                                                <div className="max-w-[240px]">
                                                    <div className="font-black text-slate-900 text-sm truncate">{p.name}</div>
                                                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{p.brand?.name || 'Generic'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4"><span className="font-mono text-[10px] font-black text-[#0B4182] bg-blue-50 px-2 py-1 rounded uppercase tracking-wider">{p.sku}</span></td>
                                        <td className="px-4 py-4"><span className="text-xs font-bold text-slate-600 truncate">{p.category?.name || 'Uncategorized'}</span></td>
                                        <td className="px-4 py-4 font-black text-slate-900 font-mono text-sm">${Number(p.wholesalePrice).toFixed(2)}</td>
                                        <td className="px-4 py-4 text-center">
                                            <div className="flex flex-col items-center gap-1">
                                                <span className={`text-[11px] font-black ${p.stock <= 10 ? 'text-red-600' : 'text-slate-900'}`}>{p.stock} Units</span>
                                                <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${p.stock <= 10 ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, (p.stock / 50) * 100)}%` }} /></div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            <span className={`px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border ${p.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>
                                                {p.isActive ? 'Active' : 'Archived'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 sticky right-0 z-10 bg-white group-hover:bg-slate-50/50 transition-colors shadow-[-2px_0_5px_rgba(0,0,0,0.01)] text-right">
                                            <div className="flex justify-end gap-1">
                                                <button onClick={() => setEditingProduct(p)} className="p-2 text-slate-400 hover:text-[#0B4182] hover:bg-blue-50 rounded-lg transition"><span className="material-symbols-outlined text-[20px]">edit_note</span></button>
                                                <button onClick={() => handleDelete(p.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"><span className="material-symbols-outlined text-[20px]">delete_sweep</span></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {totalPages > 1 && (
                    <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
                        <p className="text-xs font-bold text-slate-400">Showing page {page} of {totalPages}</p>
                        <div className="flex gap-2">
                            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-2 border border-slate-200 rounded-lg disabled:opacity-30"><span className="material-symbols-outlined text-[18px]">chevron_left</span></button>
                            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="p-2 border border-slate-200 rounded-lg disabled:opacity-30"><span className="material-symbols-outlined text-[18px]">chevron_right</span></button>
                        </div>
                    </div>
                )}
            </div>

            {(editingProduct || isCreateModalOpen) && (
                <div className="fixed inset-0 z-[250] bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="w-full max-w-5xl bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col">
                        <div className="flex-1 overflow-y-auto p-6 md:p-10">
                            <ProductForm productId={editingProduct?.id} onSuccess={() => { setEditingProduct(null); setIsCreateModalOpen(false); fetchProducts(); }} onCancel={() => { setEditingProduct(null); setIsCreateModalOpen(false); }} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
