'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function WarehouseManagerPage() {
    const { token } = useAuthStore();
    const [warehouses, setWarehouses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        address: '',
        city: '',
        state: '',
        isDefault: false
    });

    const fetchWarehouses = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/admin/logistics/warehouses`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setWarehouses(await res.json());
        } catch (e) {
            // Fallback for demo if API not ready
            setWarehouses([
                { id: 1, name: 'Main Distribution Center', code: 'WH-01', city: 'Dallas', state: 'TX', isDefault: true, isActive: true },
                { id: 2, name: 'East Coast Hub', code: 'WH-02', city: 'Newark', state: 'NJ', isDefault: false, isActive: true },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { if (token) fetchWarehouses(); }, [token]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await fetch(`${API_URL}/api/admin/logistics/warehouses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                toast.success('Warehouse created');
                setFormData({ name: '', code: '', address: '', city: '', state: '', isDefault: false });
                fetchWarehouses();
            }
        } catch { toast.error('Creation failed'); }
        finally { setIsSaving(false); }
    };

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#0B4182]">warehouse</span>
                    Warehouse Manager
                </h1>
                <p className="text-slate-500 mt-1">Manage multi-location inventory centers and fulfillment hubs.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
                    <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[20px]">add_location</span>
                        Register Warehouse
                    </h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Warehouse Name</label>
                            <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 font-medium text-sm focus:border-[#0B4182] outline-none" placeholder="e.g. West Coast Supply" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Internal Code</label>
                            <input required value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 font-medium text-sm focus:border-[#0B4182] outline-none" placeholder="e.g. WH-LAX-01" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">City</label>
                                <input value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 font-medium text-sm focus:border-[#0B4182] outline-none" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">State / Province</label>
                                <input value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 font-medium text-sm focus:border-[#0B4182] outline-none" />
                            </div>
                        </div>
                        <div className="flex items-center gap-2 py-2">
                            <input type="checkbox" id="isDefault" checked={formData.isDefault} onChange={e => setFormData({ ...formData, isDefault: e.target.checked })} className="rounded border-slate-300 text-[#0B4182] focus:ring-[#0B4182]" />
                            <label htmlFor="isDefault" className="text-sm font-semibold text-slate-600">Set as primary fulfillment hub</label>
                        </div>
                        <button disabled={isSaving} className="w-full bg-[#0B4182] text-white py-3 rounded-xl font-bold hover:bg-[#09356A] transition shadow-md disabled:opacity-50">
                            {isSaving ? 'Registering...' : 'Add Warehouse'}
                        </button>
                    </form>
                </div>

                {/* List */}
                <div className="lg:col-span-2 space-y-4">
                    {isLoading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200 animate-pulse" />
                        ))
                    ) : warehouses.map((wh) => (
                        <div key={wh.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center group hover:border-[#0B4182]/30 transition-colors">
                            <div className="flex items-start gap-4">
                                <div className="bg-slate-100 p-3 rounded-2xl text-slate-400 group-hover:bg-[#0B4182]/10 group-hover:text-[#0B4182] transition-colors">
                                    <span className="material-symbols-outlined text-[28px]">location_on</span>
                                </div>
                                <div>
                                    <h3 className="font-extrabold text-slate-800 flex items-center gap-2">
                                        {wh.name}
                                        {wh.isDefault && <span className="text-[9px] font-black bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full uppercase tracking-widest border border-emerald-200">Default</span>}
                                    </h3>
                                    <p className="text-xs font-mono font-bold text-slate-400 mt-0.5 uppercase tracking-wider">{wh.code}</p>
                                    <p className="text-sm text-slate-500 mt-2 flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[14px]">map</span>
                                        {wh.city}, {wh.state}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right flex flex-col items-end gap-2">
                                <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-widest ${wh.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${wh.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                    {wh.isActive ? 'Active' : 'Offline'}
                                </span>
                                <div className="flex gap-2">
                                    <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-[#0B4182] transition">
                                        <span className="material-symbols-outlined text-[20px]">edit</span>
                                    </button>
                                    <button className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition">
                                        <span className="material-symbols-outlined text-[20px]">delete</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
