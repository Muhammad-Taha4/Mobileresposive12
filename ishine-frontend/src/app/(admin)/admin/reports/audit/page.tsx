'use client';

const mockLogs = [
    { id: 1, action: 'login', email: 'admin@ishine.com', entityType: 'User', detail: 'Admin login via JWT', createdAt: new Date().toISOString() },
    { id: 2, action: 'product_created', email: 'admin@ishine.com', entityType: 'Product', detail: 'Created SKU ISW-001234', createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: 3, action: 'order_status_updated', email: 'admin@ishine.com', entityType: 'Order', detail: 'Order #ORD-001 → SHIPPED', createdAt: new Date(Date.now() - 7200000).toISOString() },
    { id: 4, action: 'user_approved', email: 'admin@ishine.com', entityType: 'User', detail: 'Approved reseller: john@shop.com', createdAt: new Date(Date.now() - 10800000).toISOString() },
];

const actionColors: Record<string, string> = {
    login: 'bg-blue-100 text-blue-700',
    product_created: 'bg-emerald-100 text-emerald-700',
    order_status_updated: 'bg-purple-100 text-purple-700',
    user_approved: 'bg-green-100 text-green-700',
};

export default function AuditLogsPage() {
    return (
        <div className="space-y-6 pb-20">
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#2ea4d5]">manage_search</span>
                    Audit Logs
                </h1>
                <p className="text-slate-500 mt-1">Track all admin activity across the ERP system.</p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-100 text-xs font-black text-slate-400 uppercase tracking-widest">
                        <tr>
                            <th className="px-6 py-4">Action</th>
                            <th className="px-6 py-4">Admin</th>
                            <th className="px-6 py-4">Entity</th>
                            <th className="px-6 py-4">Detail</th>
                            <th className="px-6 py-4">Timestamp</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                        {mockLogs.map(log => (
                            <tr key={log.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${actionColors[log.action] || 'bg-slate-100 text-slate-600'}`}>
                                        {log.action.replace(/_/g, ' ')}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-slate-600">{log.email}</td>
                                <td className="px-6 py-4 text-slate-500">{log.entityType}</td>
                                <td className="px-6 py-4 text-slate-700">{log.detail}</td>
                                <td className="px-6 py-4 text-slate-400 text-xs">{new Date(log.createdAt).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="text-center text-slate-400 text-sm italic">Showing demo log entries. Connect AuditLog model to backend for live data.</p>
        </div>
    );
}
