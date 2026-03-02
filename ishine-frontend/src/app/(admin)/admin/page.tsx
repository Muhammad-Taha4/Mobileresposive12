'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';

const API_URL = ''; // Use proxy for relative paths

interface DashboardStats {
    totalRevenue: number;
    totalOrders: number;
    activeUsers: number;
    pendingShipments: number;
}

const STATUS_COLORS: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
    processing: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    shipped: 'bg-purple-100 text-purple-700 border-purple-200',
    delivered: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    cancelled: 'bg-red-100 text-red-600 border-red-200',
};

const quickActions = [
    { label: 'Add Product', href: '/admin/products/new', icon: 'add_box', color: 'bg-blue-600 hover:bg-blue-700' },
    { label: 'View Orders', href: '/admin/orders', icon: 'local_shipping', color: 'bg-purple-600 hover:bg-purple-700' },
    { label: 'Approval Queue', href: '/admin/customers/approvals', icon: 'how_to_reg', color: 'bg-amber-600 hover:bg-amber-700' },
    { label: 'Revenue Report', href: '/admin/reports/revenue', icon: 'bar_chart', color: 'bg-emerald-600 hover:bg-emerald-700' },
    { label: 'Bulk Import', href: '/admin/inventory/import', icon: 'upload_file', color: 'bg-slate-700 hover:bg-slate-800' },
    { label: 'Low Stock', href: '/admin/inventory/alerts', icon: 'notification_important', color: 'bg-red-600 hover:bg-red-700' },
];

export default function AdminDashboard() {
    const { token, user } = useAuthStore();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentActivity, setRecentActivity] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const fetchStats = async () => {
            try {
                const res = await fetch(`/api/admin/stats`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                if (res.ok) {
                    setStats(data.stats);
                    setRecentActivity(data.recentActivity || []);
                }
            } catch (error) {
                console.error('Failed to fetch admin stats:', error);
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchStats();
    }, [token]);

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-[#0B4182] to-[#1a6bb3] rounded-2xl p-6 md:p-8 text-white shadow-xl shadow-blue-900/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                <div className="absolute bottom-0 left-1/2 w-48 h-48 bg-white/5 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <p className="text-blue-200 text-sm font-semibold mb-1">{greeting} 👋</p>
                        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{user?.name || 'Admin'}</h1>
                        <p className="text-blue-200 mt-1 text-sm">
                            iShine ERP — {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 bg-white/10 border border-white/20 px-4 py-2 rounded-xl text-sm font-bold">
                        <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                        CORE SYNCED — LIVE
                    </div>
                </div>
            </div>

            {/* Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse">
                            <div className="w-10 h-10 bg-slate-100 rounded-xl mb-4" />
                            <div className="h-3 w-24 bg-slate-100 rounded mb-3" />
                            <div className="h-8 w-20 bg-slate-100 rounded" />
                        </div>
                    ))
                ) : (
                    <>
                        <MetricCard
                            title="Revenue (30d)"
                            value={`$${Number(stats?.totalRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                            icon="attach_money"
                            iconBg="bg-emerald-100 text-emerald-600"
                            badge={{ text: '30 days', color: 'bg-emerald-50 text-emerald-600' }}
                        />
                        <MetricCard
                            title="Total Orders"
                            value={String(stats?.totalOrders || 0)}
                            icon="shopping_cart"
                            iconBg="bg-blue-100 text-blue-600"
                            badge={{ text: 'This month', color: 'bg-blue-50 text-blue-600' }}
                            href="/admin/orders"
                        />
                        <MetricCard
                            title="Active Resellers"
                            value={String(stats?.activeUsers || 0)}
                            icon="group"
                            iconBg="bg-purple-100 text-purple-600"
                            badge={{ text: 'Verified', color: 'bg-purple-50 text-purple-600' }}
                            href="/admin/users"
                        />
                        <MetricCard
                            title="Pending Shipments"
                            value={String(stats?.pendingShipments || 0)}
                            icon="local_shipping"
                            iconBg={stats?.pendingShipments ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'}
                            badge={stats?.pendingShipments ? { text: 'Action needed', color: 'bg-amber-50 text-amber-700' } : { text: 'All clear', color: 'bg-emerald-50 text-emerald-600' }}
                            isWarning={!!stats?.pendingShipments}
                            href="/admin/orders"
                        />
                    </>
                )}
            </div>

            {/* Quick Actions */}
            <div>
                <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-3">Quick Actions</h2>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {quickActions.map((action) => (
                        <Link
                            key={action.label}
                            href={action.href}
                            className={`${action.color} text-white rounded-xl p-4 flex flex-col items-center gap-2 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5`}
                        >
                            <span className="material-symbols-outlined text-[26px]">{action.icon}</span>
                            <span className="text-[10px] font-black text-center leading-tight uppercase tracking-widest">{action.label}</span>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Product Engine CTA */}
            <div className="bg-[#070c1a] rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#2ea4d5]/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none group-hover:scale-110 transition-transform duration-700" />
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                        <div className="text-[#2ea4d5] text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2ea4d5]" /> Advanced Product Engine v3.0
                        </div>
                        <h2 className="text-xl md:text-2xl font-extrabold">Smart Taxonomy · File Upload · Creatable Brands</h2>
                        <p className="text-slate-400 mt-2 text-sm max-w-xl leading-relaxed">
                            The new creator supports cascading category hierarchies, drag-and-drop image upload, and on-the-fly brand creation. No more switching between pages.
                        </p>
                    </div>
                    <Link href="/admin/products/new" className="bg-[#2ea4d5] hover:bg-[#1a8ab8] text-white font-extrabold px-6 py-3 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg flex items-center gap-2 whitespace-nowrap shrink-0">
                        New Product
                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                    </Link>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h2 className="font-bold text-slate-800 flex items-center gap-2">
                        <span className="material-symbols-outlined text-slate-500 text-[18px]">rss_feed</span>
                        Recent Activity Feed
                    </h2>
                    <Link href="/admin/orders" className="text-[#0B4182] text-sm font-bold hover:underline flex items-center gap-1">
                        View All <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="text-[10px] text-slate-400 uppercase font-black tracking-widest bg-slate-50/50 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4">Event</th>
                                <th className="px-6 py-4">Customer</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium whitespace-nowrap">
                            {/* The previous isLoading check for Recent Activity is now handled by the top-level loading state */}
                            {recentActivity.length > 0 ? (
                                recentActivity.map((order) => (
                                    <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-[#0B4182]/10 p-2 rounded-lg text-[#0B4182] shrink-0">
                                                    <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
                                                </div>
                                                <span className="font-bold text-slate-800">Order #{order.orderNumber}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-slate-700">{order.user?.name || 'Unknown'}</div>
                                            <div className="text-xs text-slate-400">{order.user?.businessName || order.user?.email || '—'}</div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-400 text-xs">
                                            {new Date(order.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-wider ${STATUS_COLORS[order.status?.toLowerCase()] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center gap-2 opacity-40">
                                            <span className="material-symbols-outlined text-4xl">rss_feed</span>
                                            <p className="font-bold">No recent activity yet</p>
                                            <p className="text-slate-400 text-sm">Orders will appear here in real time.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function MetricCard({ title, value, icon, iconBg, badge, isWarning, href }: {
    title: string; value: string; icon: string; iconBg: string;
    badge: { text: string; color: string };
    isWarning?: boolean;
    href?: string;
}) {
    const content = (
        <div className={`bg-white p-5 md:p-6 rounded-2xl border ${isWarning ? 'border-amber-200 shadow-amber-50' : 'border-slate-200'} shadow-sm flex flex-col relative overflow-hidden group hover:shadow-md transition-shadow cursor-${href ? 'pointer' : 'default'}`}>
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2.5 rounded-xl ${iconBg} group-hover:scale-110 transition-transform duration-200`}>
                    <span className="material-symbols-outlined text-[20px]">{icon}</span>
                </div>
                <span className={`text-[10px] font-black px-2 py-1 rounded-md ${badge.color}`}>{badge.text}</span>
            </div>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</h3>
            <p className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">{value}</p>
        </div>
    );

    if (href) {
        return <Link href={href}>{content}</Link>;
    }
    return content;
}
