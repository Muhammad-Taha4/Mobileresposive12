'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/useAuthStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AuditLogsPage() {
    const { token } = useAuthStore();
    const [logs, setLogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [actionFilter, setActionFilter] = useState('all');

    const fetchLogs = useCallback(async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams({ page: String(page), limit: '50' });
            if (actionFilter !== 'all') params.set('action', actionFilter);

            const res = await fetch(`${API_URL}/api/admin/audit-logs?${params.toString()}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setLogs(data.logs || []);
            }
        } catch (e) { console.error(e); }
        finally { setIsLoading(false); }
    }, [token, page, actionFilter]);

    useEffect(() => { if (token) fetchLogs(); }, [token, fetchLogs]);

    const ACTION_ICONS: Record<string, string> = {
        product_created: 'add_box',
        order_updated: 'local_shipping',
        user_approved: 'how_to_reg',
        login: 'login',
        taxonomy_updated: 'category',
        settings_changed: 'settings',
    };

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#0B4182]">history_edu</span>
                        System Audit Logs
                    </h1>
                    <p className="text-slate-500 mt-1">Immutable trail of all administrative actions.</p>
                </div>
                <div className="flex gap-2 bg-slate-100 rounded-xl p-1">
                    {['all', 'order', 'product', 'user'].map(f => (
                        <button key={f} onClick={() => setActionFilter(f)}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-[0.1em] transition ${actionFilter === f ? 'bg-white shadow text-[#0B4182]' : 'text-slate-400 hover:text-slate-600'}`}>
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                        <tr>
                            <th className="px-6 py-4">Action Event</th>
                            <th className="px-6 py-4">Actor (Admin)</th>
                            <th className="px-6 py-4">Entity Context</th>
                            <th className="px-6 py-4">Timestamp</th>
                            <th className="px-6 py-4 text-right">Tracing</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                        {isLoading ? (
                            Array.from({ length: 10 }).map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="px-6 py-4"><div className="h-4 w-32 bg-slate-100 rounded" /></td>
                                    <td className="px-6 py-4"><div className="h-4 w-28 bg-slate-100 rounded" /></td>
                                    <td className="px-6 py-4"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                                    <td className="px-6 py-4"><div className="h-4 w-24 bg-slate-100 rounded" /></td>
                                    <td className="px-6 py-4 text-right"><div className="h-8 w-8 bg-slate-100 rounded-full ml-auto" /></td>
                                </tr>
                            ))
                        ) : logs.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic font-bold">
                                    No administrative cycles detected yet.
                                </td>
                            </tr>
                        ) : logs.map((log) => (
                            <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="p-1.5 rounded-md bg-slate-100 text-slate-500">
                                            <span className="material-symbols-outlined text-[16px]">{ACTION_ICONS[log.action] || 'event_note'}</span>
                                        </div>
                                        <div>
                                            <span className="font-extrabold text-slate-800 capitalize tracking-tight">{log.action.replace(/_/g, ' ')}</span>
                                            {log.detail && <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{log.detail}</p>}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                        <div className="w-7 h-7 bg-[#0B4182] text-white rounded-full flex items-center justify-center font-black text-[10px] uppercase">
                                            {log.adminName?.charAt(0) || 'A'}
                                        </div>
                                        <span className="text-slate-700 font-bold">{log.adminName || 'System'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center gap-1 text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase tracking-wider">
                                        {log.entityType || 'CORE'}: #{log.entityId || '0'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-xs text-slate-400 whitespace-nowrap">
                                    {new Date(log.createdAt).toLocaleString()}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-[#0B4182] transition group" title="View Full Signature">
                                        <span className="material-symbols-outlined text-[18px]">verified_user</span>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
