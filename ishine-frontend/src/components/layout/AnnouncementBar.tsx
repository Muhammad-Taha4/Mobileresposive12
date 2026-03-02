'use client';

import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

export default function AnnouncementBar() {
    const [settings, setSettings] = useState<any>(null);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await fetch(`${API_URL}/api/settings`);
                if (res.ok) {
                    const data = await res.json();
                    setSettings(data);
                }
            } catch (e) { /* silent */ }
        };
        fetchSettings();
    }, []);

    // Use a default message if nothing is set in the admin panel
    const message = settings?.announcementText || "FREE SHIPPING ON ORDERS OVER $500 • EXCELLENCE IN MOBILE PARTS SOURCING";
    const isActive = settings?.showAnnouncement !== false;

    if (!isActive) return null;

    return (
        <div className="bg-[#0B4182] text-white py-2 text-center overflow-hidden whitespace-nowrap">
            <div className="animate-marquee inline-block px-4">
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em]">
                    {message} — {message} — {message}
                </span>
            </div>
            <style jsx>{`
                .animate-marquee {
                    display: inline-block;
                    animation: marquee 20s linear infinite;
                }
                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-33.33%); }
                }
            `}</style>
        </div>
    );
}
