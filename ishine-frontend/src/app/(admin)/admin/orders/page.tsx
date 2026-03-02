'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const PAGE_SIZE = 50;
const STATUS_OPTIONS = ['pending', 'shipped', 'delivered'] as const;

const formatAddress = (order: any) => {
    const parsed = order.shippingAddressParsed;
    if (parsed && typeof parsed === 'object') {
        return [parsed.street || parsed.address1, parsed.city, parsed.state, parsed.zip || parsed.zipCode].filter(Boolean).join(', ');
    }
    if (order.user) {
        return [order.user.streetAddress, order.user.city, order.user.state, order.user.zipCode].filter(Boolean).join(', ');
    }
    if (typeof order.shippingAddress === 'string') return order.shippingAddress.slice(0, 80);
    return '—';
};

export default function AdminOrdersPage() {
    const { token } = useAuthStore();
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    useEffect(() => {
        const t = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 350);
        return () => clearTimeout(t);
    }, [search]);

    const fetchOrders = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        try {
            const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
            if (statusFilter !== 'all') params.set('status', statusFilter);
            if (debouncedSearch) params.set('search', debouncedSearch);

            const res = await fetch(`${API_URL}/api/admin/orders?${params.toString()}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to load orders');

            setOrders(data.orders || []);
            setTotalPages(data.pagination?.totalPages || 1);
            setTotalCount(data.pagination?.total || 0);
        } catch (error: any) {
            toast.error(error.message || 'Failed to fetch orders');
        } finally {
            setIsLoading(false);
        }
    }, [token, page, statusFilter, debouncedSearch]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleUpdateStatus = async (id: number, status: string) => {
        try {
            const res = await fetch(`${API_URL}/api/admin/orders/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ status }),
            });
            if (!res.ok) throw new Error('Status update failure');
            toast.success(`Order Protocol: ${status.toUpperCase()}`);
            setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
        } catch (error: any) {
            toast.error('Failed to update status');
        }
    };

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        Order Fulfillment
                    </h1>
                    <p className="text-slate-500 mt-1 font-medium">{totalCount.toLocaleString()} logistics transactions</p>
                </div>
                <button onClick={fetchOrders} className="flex items-center gap-2 px-6 py-2.5 bg-[#0B4182] text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-900/10 transition hover:bg-[#082f5e]">
                    <span className="material-symbols-outlined text-[18px]">refresh</span> Re-Sync Engines
                </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">search</span>
                    <input
                        type="text"
                        placeholder="Search order #, customer email, taxonomy..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-2xl bg-white font-medium focus:outline-none focus:border-[#0B4182] transition shadow-sm"
                    />
                </div>
                <div className="flex gap-1 bg-white border border-slate-200 rounded-2xl p-1 shadow-sm overflow-x-auto">
                    {['all', ...STATUS_OPTIONS].map((s) => (
                        <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }} className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition ${statusFilter === s ? 'bg-[#0B4182] text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-separate border-spacing-0 min-w-[1200px]">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-6 py-4 sticky left-0 z-20 bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 shadow-[2px_0_5px_rgba(0,0,0,0.02)]">Transaction Node</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">Customer Identity</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">Logistics Destination</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">Fiscal Amount</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">Timestamp</th>
                                <th className="px-6 py-4 sticky right-0 z-20 bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right shadow-[-2px_0_5px_rgba(0,0,0,0.02)]">Fulfillment Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 font-medium">
                            {isLoading ? (
                                Array.from({ length: 8 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-6 py-4 sticky left-0 bg-white"><div className="h-10 w-32 bg-slate-50 rounded-lg" /></td>
                                        <td colSpan={4} className="px-4 py-4"><div className="h-4 w-full bg-slate-50 rounded" /></td>
                                        <td className="px-6 py-4 sticky right-0 bg-white"><div className="h-8 w-24 bg-slate-50 rounded-lg ml-auto" /></td>
                                    </tr>
                                ))
                            ) : orders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-32 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <span className="material-symbols-outlined text-6xl text-slate-200">shopping_cart_off</span>
                                            <div>
                                                <h3 className="text-xl font-black text-slate-800 tracking-tight">Zero Order Flow</h3>
                                                <p className="text-sm text-slate-400 font-bold mt-1">No transactions captured in the ERP ledger yet.</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                orders.map((o) => (
                                    <tr key={o.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4 sticky left-0 z-10 bg-white group-hover:bg-slate-50/50 transition-colors shadow-[2px_0_5px_rgba(0,0,0,0.01)]">
                                            <div className="font-black text-[#0B4182] text-sm whitespace-nowrap">Order #{o.orderNumber || o.id}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="font-bold text-slate-800 text-sm">{o.user?.name || 'Guest Checkout'}</div>
                                            <div className="text-[10px] text-slate-400 font-mono">{o.user?.email || '—'}</div>
                                        </td>
                                        <td className="px-4 py-4 max-w-[300px] truncate text-xs font-bold text-slate-500">{formatAddress(o)}</td>
                                        <td className="px-4 py-4 text-sm font-black text-slate-900">${Number(o.total || 0).toFixed(2)}</td>
                                        <td className="px-4 py-4 text-xs font-bold text-slate-400">{new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                                        <td className="px-6 py-4 sticky right-0 z-10 bg-white group-hover:bg-slate-50/50 transition-colors shadow-[-2px_0_5px_rgba(0,0,0,0.01)] text-right">
                                            <select
                                                value={o.status}
                                                onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                                                className="text-[10px] font-black border border-slate-200 rounded-full px-4 py-1.5 focus:outline-none uppercase tracking-widest bg-white hover:border-[#0B4182] transition shadow-sm"
                                            >
                                                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                                            </select>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {totalPages > 1 && (
                    <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
                        <p className="text-xs font-bold text-slate-400">Page {page} of {totalPages}</p>
                        <div className="flex gap-2">
                            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-2 border border-slate-200 rounded-xl disabled:opacity-30"><span className="material-symbols-outlined">chevron_left</span></button>
                            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="p-2 border border-slate-200 rounded-xl disabled:opacity-30"><span className="material-symbols-outlined">chevron_right</span></button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
