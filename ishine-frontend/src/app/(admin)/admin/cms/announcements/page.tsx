'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

export default function AnnouncementSettingsPage() {
    const { token } = useAuthStore();
    const [settings, setSettings] = useState({
        showAnnouncement: true,
        announcementText: '',
        announcementLink: '',
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await fetch(`${API_URL}/api/admin/settings`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setSettings({
                        showAnnouncement: data.showAnnouncement !== false,
                        announcementText: data.announcementText || '',
                        announcementLink: data.announcementLink || '',
                    });
                }
            } catch (e) { console.error(e); }
            finally { setIsLoading(false); }
        };
        if (token) fetchSettings();
    }, [token]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await fetch(`${API_URL}/api/admin/settings`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(settings)
            });
            if (res.ok) {
                toast.success('Broadcast settings updated!');
            }
        } catch {
            toast.error('Sync failure');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6 pb-20 max-w-2xl">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#0B4182]">campaign</span>
                    Announcement Bar engine
                </h1>
                <p className="text-slate-500 mt-1">Configure the global scrolling alert bar for iShine Wireless.</p>
            </div>

            <form onSubmit={handleSave} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                        <h4 className="font-bold text-slate-800">Operational Status</h4>
                        <p className="text-xs text-slate-500">Enable or disable the bar sitewide.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={settings.showAnnouncement} onChange={e => setSettings({ ...settings, showAnnouncement: e.target.checked })} />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0B4182]"></div>
                    </label>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Broadcast Message</label>
                        <textarea
                            value={settings.announcementText}
                            onChange={e => setSettings({ ...settings, announcementText: e.target.value })}
                            placeholder="e.g. 10% OFF ON ALL LCD SCREENS THIS WEEKEND! USE CODE: ISHINE10"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold min-h-[100px] focus:ring-2 focus:ring-[#0B4182]/20 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Redirection URL (Optional)</label>
                        <input
                            type="text"
                            value={settings.announcementLink}
                            onChange={e => setSettings({ ...settings, announcementLink: e.target.value })}
                            placeholder="/shop?on-sale=true"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-[#0B4182]/20 outline-none"
                        />
                    </div>
                </div>

                <div className="pt-4">
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="w-full bg-[#0B4182] text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#082f5e] transition shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {isSaving ? (
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <span className="material-symbols-outlined text-[18px]">publish</span>
                        )}
                        {isSaving ? 'Synching...' : 'Commit Settings'}
                    </button>
                </div>
            </form>
        </div>
    );
}
