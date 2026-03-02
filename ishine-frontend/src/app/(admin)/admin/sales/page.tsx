'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface SalesStats {
    totalRevenue: number;
    totalOrders: number;
    activeUsers: number;
    pendingShipments: number;
}

export default function SalesPage() {
    const { token } = useAuthStore();
    const [stats, setStats] = useState<SalesStats | null>(null);
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetch30dStats = async () => {
            try {
                const [statsRes, ordersRes] = await Promise.all([
                    fetch(`${API_URL}/api/admin/stats`, { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch(`${API_URL}/api/admin/orders?limit=100`, { headers: { 'Authorization': `Bearer ${token}` } }),
                ]);

                if (statsRes.ok) {
                    const data = await statsRes.json();
                    setStats(data.stats);
                }
                if (ordersRes.ok) {
                    const data = await ordersRes.json();
                    setOrders(data.orders || []);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        };
        if (token) fetch30dStats();
    }, [token]);

    // Derived metrics
    const avgOrderValue = orders.length > 0
        ? orders.reduce((sum, o) => sum + Number(o.total || 0), 0) / orders.length
        : 0;

    const deliveredOrders = orders.filter(o => o.status === 'delivered').length;
    const conversionRate = stats?.totalOrders ? ((deliveredOrders / stats.totalOrders) * 100).toFixed(1) : '0';

    // Group orders by day for tiny sparkline
    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return d.toLocaleDateString('en-US', { weekday: 'short' });
    });
    const dailyRevenue = last7Days.map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const dayStr = d.toDateString();
        return orders
            .filter(o => new Date(o.createdAt).toDateString() === dayStr)
            .reduce((sum, o) => sum + Number(o.total || 0), 0);
    });
    const maxDaily = Math.max(...dailyRevenue, 1);

    const metricCards = [
        {
            label: 'Revenue (30d)',
            value: isLoading ? '—' : `$${Number(stats?.totalRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            icon: 'attach_money', iconBg: 'bg-emerald-100 text-emerald-600',
            sub: '30-day rolling window',
        },
        {
            label: 'Total Orders',
            value: isLoading ? '—' : String(stats?.totalOrders || 0),
            icon: 'shopping_cart', iconBg: 'bg-blue-100 text-blue-600',
            sub: 'All time',
        },
        {
            label: 'Avg. Order Value',
            value: isLoading ? '—' : `$${avgOrderValue.toFixed(2)}`,
            icon: 'receipt_long', iconBg: 'bg-purple-100 text-purple-600',
            sub: 'Per transaction',
        },
        {
            label: 'Active Resellers',
            value: isLoading ? '—' : String(stats?.activeUsers || 0),
            icon: 'group', iconBg: 'bg-amber-100 text-amber-600',
            sub: 'Verified wholesale',
        },
        {
            label: 'Pending Shipments',
            value: isLoading ? '—' : String(stats?.pendingShipments || 0),
            icon: 'local_shipping', iconBg: stats?.pendingShipments ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500',
            sub: 'Awaiting fulfillment',
        },
        {
            label: 'Fulfilment Rate',
            value: isLoading ? '—' : `${conversionRate}%`,
            icon: 'verified', iconBg: 'bg-teal-100 text-teal-600',
            sub: 'Delivered vs. placed',
        },
    ];

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            {/* Header */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#2ea4d5]">query_stats</span>
                        Sales — Live Metrics
                    </h1>
                    <p className="text-slate-500 mt-1">Real-time B2B wholesale sales intelligence.</p>
                </div>
                <div className="flex items-center gap-2 text-xs font-black text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />LIVE
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {metricCards.map((card) => (
                    <div key={card.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                        <div className={`inline-flex p-2.5 rounded-xl ${card.iconBg} mb-3`}>
                            <span className="material-symbols-outlined text-[20px]">{card.icon}</span>
                        </div>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">{card.label}</p>
                        <p className={`text-2xl md:text-3xl font-black text-slate-900 ${isLoading ? 'animate-pulse' : ''}`}>{card.value}</p>
                        <p className="text-xs text-slate-400 mt-1">{card.sub}</p>
                    </div>
                ))}
            </div>

            {/* 7-Day Revenue Sparkline */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-start mb-5">
                    <div>
                        <h2 className="font-extrabold text-slate-800">Revenue — Last 7 Days</h2>
                        <p className="text-xs text-slate-400 mt-0.5">Daily totals from confirmed orders</p>
                    </div>
                    <Link href="/admin/reports/revenue"
                        className="text-[#0B4182] text-xs font-bold hover:underline flex items-center gap-1">
                        Full Report <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </Link>
                </div>
                <div className="flex items-end gap-2 h-36">
                    {dailyRevenue.map((val, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                            <div
                                className="w-full rounded-t-lg bg-[#0B4182]/80 hover:bg-[#2ea4d5] transition-colors cursor-default"
                                style={{ height: val > 0 ? `${(val / maxDaily) * 100}%` : '4px', minHeight: '4px' }}
                                title={`${last7Days[i]}: $${val.toFixed(2)}`}
                            />
                            <span className="text-[9px] text-slate-400 font-bold">{last7Days[i]}</span>
                        </div>
                    ))}
                </div>
                {orders.length === 0 && !isLoading && (
                    <p className="text-center text-slate-400 text-sm mt-4 italic">No orders yet — this chart updates automatically.</p>
                )}
            </div>

            {/* Order Status Breakdown */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h2 className="font-extrabold text-slate-800 mb-4">Order Status Breakdown</h2>
                {isLoading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="flex items-center gap-3 animate-pulse">
                                <div className="h-4 w-20 bg-slate-100 rounded" />
                                <div className="flex-1 h-4 bg-slate-100 rounded-full" />
                                <div className="h-4 w-8 bg-slate-100 rounded" />
                            </div>
                        ))}
                    </div>
                ) : (
                    ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(status => {
                        const count = orders.filter(o => o.status === status).length;
                        const pct = orders.length > 0 ? (count / orders.length) * 100 : 0;
                        const COLORS: Record<string, string> = {
                            pending: 'bg-amber-400', confirmed: 'bg-blue-400',
                            processing: 'bg-indigo-400', shipped: 'bg-purple-400',
                            delivered: 'bg-emerald-500', cancelled: 'bg-red-400',
                        };
                        return (
                            <div key={status} className="flex items-center gap-3 mb-3">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider w-20 shrink-0">{status}</span>
                                <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                                    <div className={`h-full ${COLORS[status]} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                                </div>
                                <span className="text-[11px] font-black text-slate-600 w-8 text-right">{count}</span>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'All Orders', href: '/admin/orders', icon: 'receipt_long', color: 'bg-blue-600' },
                    { label: 'Top Selling', href: '/admin/sales/top-selling', icon: 'trending_up', color: 'bg-emerald-600' },
                    { label: 'Quotes', href: '/admin/sales/quotes', icon: 'request_quote', color: 'bg-purple-600' },
                    { label: 'Abandoned', href: '/admin/sales/abandoned-carts', icon: 'shopping_cart_off', color: 'bg-amber-600' },
                ].map(link => (
                    <Link key={link.label} href={link.href}
                        className={`${link.color} text-white rounded-xl p-4 flex flex-col items-center gap-2 text-center hover:opacity-90 transition`}>
                        <span className="material-symbols-outlined text-[24px]">{link.icon}</span>
                        <span className="text-xs font-black uppercase tracking-widest">{link.label}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
}
