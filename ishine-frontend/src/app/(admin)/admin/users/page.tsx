'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const PAGE_SIZE = 50;
const TIERS = ['Standard', 'VIP Silver', 'VIP Gold', 'VIP Platinum'];

export default function AdminUsersPage() {
    const { token } = useAuthStore();
    const [users, setUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        const t = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 350);
        return () => clearTimeout(t);
    }, [search]);

    const fetchUsers = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        try {
            const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
            if (debouncedSearch) params.set('search', debouncedSearch);
            if (roleFilter !== 'all') params.set('role', roleFilter);

            const res = await fetch(`${API_URL}/api/admin/users?${params.toString()}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to load users');

            const list = Array.isArray(data) ? data : data.users || [];
            setUsers(list);
            setTotalCount(data.total || list.length);
            setTotalPages(data.totalPages || Math.ceil((data.total || list.length) / PAGE_SIZE));
        } catch (error: any) {
            toast.error(error.message || 'Failed to fetch users');
        } finally {
            setIsLoading(false);
        }
    }, [token, page, debouncedSearch, roleFilter]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const updateUser = async (userId: number, payload: Record<string, any>, successMessage: string) => {
        try {
            const res = await fetch(`${API_URL}/api/admin/users/${userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to update user');

            toast.success(successMessage);
            setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...payload } : u)));
        } catch (error: any) {
            toast.error(error.message || 'Failed to update user');
        }
    };

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        User Management
                    </h1>
                    <p className="text-slate-500 mt-1 font-medium">{totalCount.toLocaleString()} registered identities in ecosystem</p>
                </div>
                <button onClick={fetchUsers} className="p-3 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-[#0B4182] hover:border-[#0B4182] transition shadow-sm">
                    <span className="material-symbols-outlined text-[20px]">refresh</span>
                </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">search</span>
                    <input
                        type="text"
                        placeholder="Search by name, email, or business..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-2xl bg-white text-slate-800 font-medium focus:outline-none focus:border-[#0B4182] transition shadow-sm"
                    />
                </div>
                <div className="flex gap-1 bg-white border border-slate-200 rounded-2xl p-1 shadow-sm">
                    {(['all', 'admin', 'reseller', 'customer'] as const).map((r) => (
                        <button key={r} onClick={() => { setRoleFilter(r); setPage(1); }} className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition ${roleFilter === r ? 'bg-[#0B4182] text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>
                            {r}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-separate border-spacing-0 min-w-[1200px]">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-6 py-4 sticky left-0 z-20 bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 shadow-[2px_0_5px_rgba(0,0,0,0.02)]">User Identity</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">Business Registry</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">Tax ID / EIN</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">Access Role</th>
                                <th className="px-4 py-4 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">Commercial Tier</th>
                                <th className="px-6 py-4 sticky right-0 z-20 bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right shadow-[-2px_0_5px_rgba(0,0,0,0.02)]">Operational Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 font-medium">
                            {isLoading ? (
                                Array.from({ length: 8 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-6 py-4 sticky left-0 bg-white"><div className="h-10 w-48 bg-slate-50 rounded-lg" /></td>
                                        <td colSpan={4} className="px-4 py-4"><div className="h-4 w-full bg-slate-50 rounded" /></td>
                                        <td className="px-6 py-4 sticky right-0 bg-white"><div className="h-8 w-16 bg-slate-50 rounded-lg ml-auto" /></td>
                                    </tr>
                                ))
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-32 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <span className="material-symbols-outlined text-6xl text-slate-200">person_off</span>
                                            <div>
                                                <h3 className="text-xl font-black text-slate-800 tracking-tight">Zero User Records</h3>
                                                <p className="text-sm text-slate-400 font-bold mt-1">No registered identities found in current scope.</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                users.map((u) => (
                                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4 sticky left-0 z-10 bg-white group-hover:bg-slate-50/50 transition-colors shadow-[2px_0_5px_rgba(0,0,0,0.01)]">
                                            <div>
                                                <div className="font-black text-slate-900 text-sm whitespace-nowrap">{u.name || 'Anonymous Entity'}</div>
                                                <div className="text-[10px] text-slate-400 font-mono">{u.email}</div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-xs font-bold text-slate-700">{u.businessName || '—'}</div>
                                            <div className="text-[10px] text-slate-400">{u.phone || '—'}</div>
                                        </td>
                                        <td className="px-4 py-4 font-mono text-[10px] font-black text-slate-500">{u.taxId || '—'}</td>
                                        <td className="px-4 py-4">
                                            <select
                                                value={u.role}
                                                onChange={(e) => updateUser(u.id, { role: e.target.value }, 'Protocol Updated')}
                                                className="text-[10px] font-black border border-slate-200 rounded-full px-4 py-1.5 focus:outline-none uppercase tracking-widest bg-white hover:border-[#0B4182] transition shadow-sm"
                                            >
                                                <option value="customer">CUSTOMER</option>
                                                <option value="reseller">RESELLER</option>
                                                <option value="admin">ADMIN</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-4">
                                            <select
                                                value={u.tier || 'Standard'}
                                                onChange={(e) => updateUser(u.id, { tier: e.target.value }, 'Tier Cycle Updated')}
                                                className="text-[10px] font-black border border-slate-200 rounded-full px-4 py-1.5 focus:outline-none uppercase tracking-widest bg-white hover:border-[#0B4182] transition shadow-sm"
                                            >
                                                {TIERS.map((t) => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 sticky right-0 z-10 bg-white group-hover:bg-slate-50/50 transition-colors shadow-[-2px_0_5px_rgba(0,0,0,0.01)] text-right">
                                            {u.status !== 'active' ? (
                                                <button onClick={() => updateUser(u.id, { status: 'active' }, 'Node Activated')} className="px-4 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 transition">Authorize</button>
                                            ) : (
                                                <button onClick={() => updateUser(u.id, { status: 'suspended' }, 'Node Suspended')} className="px-4 py-1.5 bg-red-50 text-red-700 border border-red-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition">Suspend</button>
                                            )}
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
