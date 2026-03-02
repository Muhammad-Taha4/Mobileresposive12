'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import AdminSidebar from './AdminSidebar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const { user, isLoading, logout } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        if (!isLoading && !user) {
            router.replace('/login');
        } else if (!isLoading && user && user.role?.toUpperCase() !== 'ADMIN' && user.role?.toUpperCase() !== 'MANAGER') {
            router.replace('/');
        }
    }, [user, isLoading, router]);

    // Close mobile nav on route change
    useEffect(() => { setMobileOpen(false); }, [pathname]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#0a0f1e]">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2ea4d5]" />
                    <p className="text-slate-400 text-sm font-semibold">Authenticating ERP access...</p>
                </div>
            </div>
        );
    }

    // If not loading and no user, we either show nothing (waiting for redirect) or the content
    if (!user) return null;

    return (
        <div className="h-screen bg-slate-50 overflow-hidden relative z-[100]">
            <div className="max-w-[1440px] mx-auto h-full px-0"> {/* Removed px-4 to maximize space */}
                <div className="flex h-full">
                    {/* Desktop Sidebar */}
                    <div className="w-64 shrink-0 hidden md:block">
                        <AdminSidebar />
                    </div>

                    {/* Mobile Overlay Sidebar */}
                    {mobileOpen && (
                        <div className="md:hidden fixed inset-0 z-50 flex">
                            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
                            <div className="relative z-10 w-64 h-full bg-[#0a0f1e] overflow-y-auto">
                                <AdminSidebar />
                            </div>
                        </div>
                    )}

                    {/* Main content area */}
                    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                        {/* Top Header Bar */}
                        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 shrink-0 shadow-sm z-10">
                            <div className="flex items-center gap-3">
                                {/* Mobile hamburger */}
                                <button
                                    onClick={() => setMobileOpen(true)}
                                    className="md:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition"
                                >
                                    <span className="material-symbols-outlined text-[22px]">menu</span>
                                </button>

                                {/* Breadcrumb */}
                                <div className="text-sm font-semibold text-slate-500 hidden md:flex items-center gap-1">
                                    <span className="text-slate-300">ERP</span>
                                    <span className="text-slate-300 mx-1">/</span>
                                    <span className="text-slate-700 capitalize">{pathname.split('/').filter(Boolean).slice(1).join(' / ') || 'Dashboard'}</span>
                                </div>
                                {/* Mobile brand */}
                                <span className="md:hidden text-base font-extrabold text-[#0B4182]">iShine ERP</span>
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Quick Add Product */}
                                <Link href="/admin/products/new" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#0B4182] text-white rounded-lg text-xs font-bold hover:bg-[#09356A] transition">
                                    <span className="material-symbols-outlined text-[14px]">add</span>
                                    New Product
                                </Link>

                                {/* Notifications */}
                                <button className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition">
                                    <span className="material-symbols-outlined text-[20px]">notifications</span>
                                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
                                </button>

                                {/* User Avatar */}
                                <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                                    <div className="w-8 h-8 rounded-full bg-[#0B4182]/10 text-[#0B4182] flex items-center justify-center font-black text-sm uppercase">
                                        {(user.name || user.email || 'A').charAt(0)}
                                    </div>
                                    <div className="hidden md:block">
                                        <p className="text-xs font-bold text-slate-800 leading-tight">{user.name || 'Admin'}</p>
                                        <p className="text-[10px] text-slate-400 leading-tight">{user.role?.toUpperCase()}</p>
                                    </div>
                                    <button
                                        onClick={() => { logout(); router.replace('/login'); }}
                                        title="Log out"
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition ml-1"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">logout</span>
                                    </button>
                                </div>
                            </div>
                        </header>

                        {/* Page Content */}
                        <main className="flex-1 overflow-y-auto p-4 md:p-6 relative">
                            {children}
                        </main>
                    </div>
                </div>
            </div>
        </div>
    );
}
