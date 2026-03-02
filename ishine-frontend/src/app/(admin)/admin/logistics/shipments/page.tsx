'use client';
export default function ShipmentsPage() {
    return (
        <div className="space-y-6 pb-20">
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#2ea4d5]">local_shipping</span>
                    Shipments Tracker
                </h1>
                <p className="text-slate-500 mt-1">Live tracking for all outbound shipments. Coming soon.</p>
            </div>
        </div>
    );
}
