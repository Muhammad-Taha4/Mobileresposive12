'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function RevenueAnalyticsPage() {
    const { token } = useAuthStore();
    const [orders, setOrders] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [yearFilter, setYearFilter] = useState(new Date().getFullYear());

    useEffect(() => {
        const load = async () => {
            setIsLoading(true);
            try {
                const [sRes, oRes] = await Promise.all([
                    fetch(`${API_URL}/api/admin/stats`, { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch(`${API_URL}/api/admin/orders?limit=200`, { headers: { 'Authorization': `Bearer ${token}` } }),
                ]);
                if (sRes.ok) setStats((await sRes.json()).stats);
                if (oRes.ok) setOrders((await oRes.json()).orders || []);
            } catch (e) { console.error(e); }
            finally { setIsLoading(false); }
        };
        if (token) load();
    }, [token]);

    // Build monthly revenue data for selected year
    const monthlyRevenue = MONTHS.map((_, i) => {
        return orders
            .filter(o => {
                const d = new Date(o.createdAt);
                return d.getFullYear() === yearFilter && d.getMonth() === i && o.status !== 'cancelled';
            })
            .reduce((sum, o) => sum + Number(o.total || 0), 0);
    });

    const maxMonthly = Math.max(...monthlyRevenue, 1);
    const totalYTD = monthlyRevenue.reduce((a, b) => a + b, 0);
    const topMonth = monthlyRevenue.indexOf(Math.max(...monthlyRevenue));
    const avgOrderValue = orders.length > 0
        ? orders.reduce((s, o) => s + Number(o.total || 0), 0) / orders.length
        : 0;

    // Top customers by spend
    const customerMap: Record<string, { name: string; business: string; total: number; count: number }> = {};
    orders.forEach(o => {
        if (!o.user) return;
        const key = String(o.userId || o.user?.id || 0);
        if (!customerMap[key]) {
            customerMap[key] = { name: o.user.name || 'Unknown', business: o.user.businessName || '', total: 0, count: 0 };
        }
        customerMap[key].total += Number(o.total || 0);
        customerMap[key].count += 1;
    });
    const topCustomers = Object.values(customerMap).sort((a, b) => b.total - a.total).slice(0, 5);

    const summaryCards = [
        { label: 'Revenue (30d)', value: `$${Number(stats?.totalRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: 'attach_money', color: 'bg-emerald-100 text-emerald-600' },
        { label: `Total Revenue ${yearFilter}`, value: `$${totalYTD.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: 'bar_chart', color: 'bg-blue-100 text-blue-600' },
        { label: 'Avg Order Value', value: `$${avgOrderValue.toFixed(2)}`, icon: 'receipt_long', color: 'bg-purple-100 text-purple-600' },
        { label: 'Best Month', value: monthlyRevenue.some(v => v > 0) ? MONTHS[topMonth] : '—', icon: 'emoji_events', color: 'bg-amber-100 text-amber-600' },
    ];

    const years = [yearFilter, yearFilter - 1, yearFilter - 2];

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            {/* Header */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#2ea4d5]">bar_chart</span>
                        Revenue Analytics
                    </h1>
                    <p className="text-slate-500 mt-1">B2B wholesale revenue trends and performance insights.</p>
                </div>
                <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
                    {years.map(y => (
                        <button key={y} onClick={() => setYearFilter(y)}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition ${yearFilter === y ? 'bg-white shadow text-[#0B4182]' : 'text-slate-500 hover:text-slate-700'}`}>
                            {y}
                        </button>
                    ))}
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {summaryCards.map(card => (
                    <div key={card.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                        <div className={`inline-flex p-2.5 rounded-xl ${card.color} mb-3`}>
                            <span className="material-symbols-outlined text-[20px]">{card.icon}</span>
                        </div>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">{card.label}</p>
                        <p className={`text-2xl font-black text-slate-900 ${isLoading ? 'opacity-40 animate-pulse' : ''}`}>{isLoading ? '...' : card.value}</p>
                    </div>
                ))}
            </div>

            {/* Monthly Revenue Bar Chart */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="font-extrabold text-slate-800">Monthly Revenue — {yearFilter}</h2>
                    {totalYTD > 0 && (
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                            Total: ${totalYTD.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                    )}
                </div>
                <div className="flex items-end gap-2 h-52">
                    {MONTHS.map((month, i) => {
                        const val = monthlyRevenue[i];
                        const pct = (val / maxMonthly) * 100;
                        const isCurrentMonth = new Date().getMonth() === i && new Date().getFullYear() === yearFilter;
                        return (
                            <div key={month} className="flex-1 flex flex-col items-center gap-1.5 group">
                                <div className="relative w-full flex flex-col items-center">
                                    {val > 0 && (
                                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] font-black text-slate-500 opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                                            ${val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val.toFixed(0)}
                                        </span>
                                    )}
                                    <div
                                        className={`w-full rounded-t-lg transition-colors ${isCurrentMonth ? 'bg-[#2ea4d5]' : 'bg-[#0B4182]/80 hover:bg-[#2ea4d5]'}`}
                                        style={{ height: val > 0 ? `${Math.max(pct, 3)}%` : '3px', minHeight: '3px' }}
                                    />
                                </div>
                                <span className={`text-[9px] font-bold ${isCurrentMonth ? 'text-[#2ea4d5]' : 'text-slate-400'}`}>{month}</span>
                            </div>
                        );
                    })}
                </div>
                {!isLoading && totalYTD === 0 && (
                    <p className="text-center text-slate-400 text-sm mt-6 italic">
                        No revenue data for {yearFilter}. Once orders are placed, this chart auto-populates.
                    </p>
                )}
            </div>

            {/* Top Customers */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-5 border-b border-slate-100 font-extrabold text-slate-800 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#2ea4d5] text-[20px]">leaderboard</span>
                    Top Customers by Spend
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                        <tr>
                            <th className="px-6 py-3">#</th>
                            <th className="px-6 py-3">Customer</th>
                            <th className="px-6 py-3">Orders</th>
                            <th className="px-6 py-3">Total Spend</th>
                            <th className="px-6 py-3">Avg / Order</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                        {isLoading ? (
                            Array.from({ length: 5 }).map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="px-6 py-4"><div className="h-4 w-4 bg-slate-100 rounded" /></td>
                                    <td className="px-6 py-4"><div className="h-4 w-36 bg-slate-100 rounded" /></td>
                                    <td className="px-6 py-4"><div className="h-4 w-12 bg-slate-100 rounded" /></td>
                                    <td className="px-6 py-4"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                                    <td className="px-6 py-4"><div className="h-4 w-16 bg-slate-100 rounded" /></td>
                                </tr>
                            ))
                        ) : topCustomers.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">
                                    No customer data yet. Orders placed will appear here automatically.
                                </td>
                            </tr>
                        ) : topCustomers.map((c, i) => (
                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 text-slate-400 font-black text-sm">#{i + 1}</td>
                                <td className="px-6 py-4">
                                    <div className="font-semibold text-slate-800">{c.name}</div>
                                    {c.business && <div className="text-xs text-slate-400">{c.business}</div>}
                                </td>
                                <td className="px-6 py-4">
                                    <span className="bg-slate-100 text-slate-600 font-black text-xs px-2 py-1 rounded-full">{c.count}</span>
                                </td>
                                <td className="px-6 py-4 font-black text-slate-900">
                                    ${c.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </td>
                                <td className="px-6 py-4 text-slate-600">
                                    ${(c.total / c.count).toFixed(2)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
