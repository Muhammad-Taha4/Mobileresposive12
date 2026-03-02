'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navGroups = [
    {
        title: 'Overview',
        items: [
            { name: 'Dashboard', href: '/admin', icon: 'dashboard' },
        ]
    },
    {
        title: 'Sales',
        items: [
            { name: 'Live Metrics', href: '/admin/sales', icon: 'query_stats' },
            { name: 'Quotes', href: '/admin/sales/quotes', icon: 'request_quote' },
            { name: 'Abandoned Carts', href: '/admin/sales/abandoned-carts', icon: 'remove_shopping_cart' },
            { name: 'Top Selling', href: '/admin/sales/top-selling', icon: 'trending_up' },
        ]
    },
    {
        title: 'Inventory',
        items: [
            { name: 'Inventory Engine', href: '/admin/products', icon: 'inventory_2' },
            { name: 'Multi-Warehouse', href: '/admin/inventory/warehouses', icon: 'warehouse' },
            { name: 'Bulk Importer', href: '/admin/inventory/import', icon: 'upload_file' },
            { name: 'Low Stock Alerts', href: '/admin/inventory/alerts', icon: 'notification_important' },
        ]
    },
    {
        title: 'Customers',
        items: [
            { name: 'User Management', href: '/admin/users', icon: 'group' },
            { name: 'Approval Queue', href: '/admin/customers/approvals', icon: 'how_to_reg' },
            { name: 'Pricing Tiers', href: '/admin/customers/tiers', icon: 'workspace_premium' },
            { name: 'Credit Limits', href: '/admin/customers/credit', icon: 'credit_score' },
        ]
    },
    {
        title: 'Logistics',
        items: [
            { name: 'Order Fulfillment', href: '/admin/orders', icon: 'local_shipping' },
            { name: 'Shipments', href: '/admin/logistics/shipments', icon: 'conveyorss_belt' },
            { name: 'RMA / Returns', href: '/admin/logistics/rma', icon: 'keyboard_return' },
            { name: 'Packing Slips', href: '/admin/logistics/packing-slips', icon: 'receipt_long' },
        ]
    },
    {
        title: 'CMS',
        items: [
            { name: 'Hero Banners', href: '/admin/content/banners', icon: 'view_carousel' },
            { name: 'Featured Products', href: '/admin/cms/featured', icon: 'star' },
            { name: 'Pages (CMS)', href: '/admin/cms', icon: 'description' },
            { name: 'Announcement Bar', href: '/admin/cms/announcements', icon: 'campaign' },
        ]
    },
    {
        title: 'Taxonomy',
        items: [
            { name: 'Brands & Categories', href: '/admin/taxonomy', icon: 'category' },
        ]
    },
    {
        title: 'Reports',
        items: [
            { name: 'Revenue Analytics', href: '/admin/reports/revenue', icon: 'bar_chart' },
            { name: 'Tax Reports', href: '/admin/reports/tax', icon: 'receipt' },
            { name: 'Audit Logs', href: '/admin/reports/audit', icon: 'manage_search' },
        ]
    },
    {
        title: 'Settings',
        items: [
            { name: 'General Settings', href: '/admin/settings/general', icon: 'settings' },
            { name: 'Payments & Finance', href: '/admin/finance', icon: 'payments' },
        ]
    }
];

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-64 bg-[#0a0f1e] border-r border-white/5 hidden md:flex flex-col shadow-2xl flex-shrink-0 z-20 h-full">
            {/* Header */}
            <div className="h-16 flex items-center px-4 border-b border-white/5 shrink-0">
                <span className="text-lg font-extrabold text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-[22px] text-[#2ea4d5]">manage_accounts</span>
                    <span className="text-[#2ea4d5]">iShine</span>&nbsp;ERP
                </span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-5 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
                {navGroups.map((group) => (
                    <div key={group.title}>
                        <h3 className="px-3 text-[9px] uppercase font-black text-slate-500 mb-1.5 tracking-widest">
                            {group.title}
                        </h3>
                        <div className="space-y-0.5">
                            {group.items.map((item) => {
                                const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm font-semibold group/nav ${isActive
                                            ? 'bg-[#2ea4d5] text-white shadow-lg shadow-[#2ea4d5]/20'
                                            : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                            }`}
                                    >
                                        <span className={`material-symbols-outlined text-[18px] shrink-0 ${isActive ? 'text-white' : 'text-slate-500 group-hover/nav:text-white'}`}>
                                            {item.icon}
                                        </span>
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Footer */}
            <div className="p-3 border-t border-white/5 space-y-1">
                <Link
                    href="/"
                    className="flex items-center gap-3 px-3 py-2 text-sm font-semibold text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                >
                    <span className="material-symbols-outlined text-[18px] shrink-0">storefront</span>
                    Exit to Store
                </Link>
            </div>
        </aside>
    );
}
