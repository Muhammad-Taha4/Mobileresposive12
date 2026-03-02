'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

export default function TaxonomyPage() {
    const { token } = useAuthStore();
    const [brands, setBrands] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'brands' | 'categories'>('brands');
    const [isSaving, setIsSaving] = useState(false);
    const [editingItem, setEditingItem] = useState<any>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        parentId: '',
        isActive: true,
        sortOrder: '0',
    });

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [bRes, cRes] = await Promise.all([
                fetch(`${API_URL}/api/admin/taxonomy/brands`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_URL}/api/admin/taxonomy/categories`, { headers: { 'Authorization': `Bearer ${token}` } }),
            ]);
            if (bRes.ok) setBrands(await bRes.json());
            if (cRes.ok) setCategories(await cRes.json());
        } catch (e) { console.error(e); }
        finally { setIsLoading(false); }
    };

    useEffect(() => { if (token) fetchData(); }, [token]);

    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!formData.name.trim()) return;
        setIsSaving(true);

        const endpoint = activeTab === 'brands' ? 'brands' : 'categories';
        const url = editingItem
            ? `${API_URL}/api/admin/taxonomy/${endpoint}/${editingItem.id}`
            : `${API_URL}/api/admin/taxonomy/${endpoint}`;

        const fd = new FormData();
        fd.append('name', formData.name);
        fd.append('slug', formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
        fd.append('isActive', String(formData.isActive));
        fd.append('sortOrder', formData.sortOrder);
        if (formData.parentId) fd.append('parentId', formData.parentId);
        if (fileRef.current?.files?.[0]) fd.append('image', fileRef.current.files[0]);

        try {
            const res = await fetch(url, {
                method: editingItem ? 'PUT' : 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: fd
            });
            if (res.ok) {
                toast.success(`${editingItem ? 'Updated' : 'Created'} successfully!`);
                closeModal();
                fetchData();
            }
        } catch { toast.error('Save failed'); }
        finally { setIsSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this item? Irreversible in ERP.')) return;
        const endpoint = activeTab === 'brands' ? 'brands' : 'categories';
        try {
            const res = await fetch(`${API_URL}/api/admin/taxonomy/${endpoint}/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) { toast.success('Deleted'); fetchData(); }
        } catch { toast.error('Failed to delete'); }
    };

    const openModal = (item: any = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                name: item.name,
                slug: item.slug,
                parentId: item.parentId ? String(item.parentId) : '',
                isActive: item.isActive,
                sortOrder: String(item.sortOrder || 0),
            });
        } else {
            setEditingItem(null);
            setFormData({ name: '', slug: '', parentId: '', isActive: true, sortOrder: '0' });
        }
    };

    const closeModal = () => {
        setEditingItem(null);
        if (fileRef.current) fileRef.current.value = '';
    };

    const list = activeTab === 'brands' ? brands : categories;

    return (
        <div className="space-y-6 pb-20">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                        Taxonomy Engine
                        <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">Master</span>
                    </h1>
                    <p className="text-slate-500 mt-1 font-medium">Control the architectural hierarchy of your inventory.</p>
                </div>
                <button onClick={() => openModal()} className="bg-[#0B4182] text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#082f5e] transition shadow-lg flex items-center gap-2">
                    <span className="material-symbols-outlined">add_circle</span>
                    New {activeTab === 'brands' ? 'Brand' : 'Category'}
                </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-white border border-slate-200 rounded-2xl p-1 shadow-sm w-fit">
                {(['brands', 'categories'] as const).map(tab => (
                    <button key={tab} onClick={() => { setActiveTab(tab); setEditingItem(null); }}
                        className={`px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition ${activeTab === tab ? 'bg-[#0B4182] text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>
                        {tab} ({tab === 'brands' ? brands.length : categories.length})
                    </button>
                ))}
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <tr>
                            <th className="px-6 py-4">Identity</th>
                            <th className="px-6 py-4">Slug / Path</th>
                            {activeTab === 'categories' && <th className="px-6 py-4">Parent</th>}
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Operations</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                        {isLoading ? (
                            Array.from({ length: 5 }).map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td colSpan={5} className="px-6 py-4"><div className="h-10 w-full bg-slate-50 rounded-lg" /></td>
                                </tr>
                            ))
                        ) : list.length === 0 ? (
                            <tr><td colSpan={5} className="px-6 py-20 text-center text-slate-400 font-bold">No records found.</td></tr>
                        ) : list.map((item) => {
                            const imgSrc = item.image || item.logo;
                            const fullImgSrc = imgSrc?.startsWith('/uploads/') ? `${API_URL}${imgSrc}` : imgSrc;
                            return (
                                <tr key={item.id} className="hover:bg-slate-50 group transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden border border-slate-200">
                                                {fullImgSrc ? <img src={fullImgSrc} className="w-full h-full object-contain p-1" alt="" /> : <span className="material-symbols-outlined text-slate-300">image</span>}
                                            </div>
                                            <div>
                                                <div className="font-black text-slate-900">{item.name}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">ID: {item.id}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-mono text-[10px] font-bold text-[#0B4182] bg-blue-50/30 rounded inline-block mt-4 mx-6">{item.slug}</td>
                                    {activeTab === 'categories' && (
                                        <td className="px-6 py-4 text-slate-500 text-xs font-bold">
                                            {item.parentId ? <span className="bg-slate-100 px-2 py-1 rounded">{categories.find(c => c.id === item.parentId)?.name || 'Unknown'}</span> : '—'}
                                        </td>
                                    )}
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${item.isActive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-50 text-slate-400'}`}>
                                            {item.isActive ? 'Active' : 'Offline'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-1">
                                            <button onClick={() => openModal(item)} className="p-2 text-slate-400 hover:text-[#0B4182] hover:bg-blue-50 rounded-lg transition"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                                            <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"><span className="material-symbols-outlined text-[18px]">delete</span></button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Edit/Create Modal */}
            {(editingItem !== null || (isLoading === false && formData.name !== '')) && (
                <div className="fixed inset-0 z-[300] bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleSubmit} className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-8 border border-slate-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-black text-slate-900">{editingItem ? 'Edit State' : 'New Identity'}</h2>
                            <button type="button" onClick={() => { setEditingItem(null); setFormData({ ...formData, name: '' }); }} className="text-slate-400 hover:text-slate-900"><span className="material-symbols-outlined">close</span></button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Display Name</label>
                                <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold" />
                            </div>

                            {activeTab === 'categories' && (
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Parent Category</label>
                                    <select value={formData.parentId} onChange={e => setFormData({ ...formData, parentId: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold">
                                        <option value="">No Parent (Top Level)</option>
                                        {categories.filter(c => c.id !== editingItem?.id).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Visual Asset (Image/Logo)</label>
                                <input type="file" ref={fileRef} accept="image/*" className="w-full text-xs font-bold text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-blue-50 file:text-[#0B4182] hover:file:bg-blue-100" />
                            </div>

                            <div className="flex items-center gap-6 pt-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} className="w-4 h-4 rounded text-[#0B4182]" />
                                    <span className="text-xs font-bold text-slate-700">Operational Active</span>
                                </label>
                            </div>
                        </div>

                        <div className="mt-8 flex gap-3">
                            <button type="button" onClick={() => { setEditingItem(null); setFormData({ ...formData, name: '' }); }} className="flex-1 py-3 border border-slate-200 rounded-xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition">Cancel</button>
                            <button type="submit" disabled={isSaving} className="flex-1 py-3 bg-[#0B4182] text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#082f5e] transition shadow-lg disabled:opacity-50">
                                {isSaving ? 'Synching...' : (editingItem ? 'Commit Pulse' : 'Broadcast')}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
