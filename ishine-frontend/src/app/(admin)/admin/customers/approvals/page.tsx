'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ResellerApprovalsPage() {
    const { token } = useAuthStore();
    const [applications, setApplications] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchApplications = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/admin/users?status=pending&role=reseller`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setApplications(data.users || []);
            }
        } catch (e) { console.error(e); }
        finally { setIsLoading(false); }
    };

    useEffect(() => { if (token) fetchApplications(); }, [token]);

    const handleAction = async (userId: number, approved: boolean) => {
        try {
            const res = await fetch(`${API_URL}/api/admin/users/${userId}/approve`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ approved })
            });
            if (res.ok) {
                toast.success(approved ? 'Application Approved!' : 'Application Rejected');
                fetchApplications(); // Refresh
            }
        } catch { toast.error('Action failed'); }
    };

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                        <span className="material-symbols-outlined text-amber-500">how_to_reg</span>
                        Reseller Approval Queue
                    </h1>
                    <p className="text-slate-500 mt-1">Review and approve new wholesale accounts.</p>
                </div>
                {!isLoading && (
                    <div className="text-[10px] font-black bg-amber-50 text-amber-600 border border-amber-200 px-3 py-1.5 rounded-full uppercase tracking-widest">
                        {applications.length} PENDING APPLICATIONS
                    </div>
                )}
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-64 bg-white rounded-2xl border border-slate-200 animate-pulse" />
                    ))}
                </div>
            ) : applications.length === 0 ? (
                <div className="bg-emerald-50 border-2 border-emerald-100 p-12 rounded-3xl text-center flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-emerald-500 shadow-sm">
                        <span className="material-symbols-outlined text-4xl">check_circle</span>
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-emerald-800">Queue is Clear!</h2>
                        <p className="text-emerald-600 font-medium">No pending reseller applications at the moment.</p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {applications.map((app) => (
                        <div key={app.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-2xl bg-[#0B4182]/5 text-[#0B4182] flex items-center justify-center font-black text-xl uppercase italic">
                                            {app.name?.charAt(0) || 'U'}
                                        </div>
                                        <div>
                                            <h3 className="font-extrabold text-slate-900">{app.name}</h3>
                                            <p className="text-xs text-slate-400 font-mono tracking-tighter">{app.email}</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        Received: {new Date(app.createdAt).toLocaleDateString()}
                                    </span>
                                </div>

                                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-slate-400 uppercase tracking-wider">Business Name</span>
                                        <span className="font-extrabold text-slate-700">{app.businessName || '—'}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-slate-400 uppercase tracking-wider">Tax ID / EIN</span>
                                        <code className="bg-slate-200/50 px-2 py-0.5 rounded text-[#0B4182] font-black">{app.taxId || 'N/A'}</code>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-slate-400 uppercase tracking-wider">Contact Phone</span>
                                        <span className="font-extrabold text-slate-700">{app.phone || '—'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 border-t border-slate-100">
                                <button
                                    onClick={() => handleAction(app.id, false)}
                                    className="p-4 bg-slate-50 text-slate-500 font-black text-xs uppercase tracking-widest hover:bg-red-50 hover:text-red-600 transition flex items-center justify-center gap-2 border-r border-slate-100"
                                >
                                    <span className="material-symbols-outlined text-[18px]">close</span>
                                    Reject
                                </button>
                                <button
                                    onClick={() => handleAction(app.id, true)}
                                    className="p-4 bg-[#0B4182] text-white font-black text-xs uppercase tracking-widest hover:bg-[#09356A] transition flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-[18px]">verified</span>
                                    Approve Account
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
