"use client";
import Link from 'next/link';
import { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import { generatedProducts } from '@/lib/mockData';
import { useCartStore } from '@/store/useCartStore';
import { useAuth } from '@/context/AuthContext';
import { useDebounce } from '@/hooks/useDebounce';

export default function Navbar() {
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearchActive, setIsSearchActive] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const [categories, setCategories] = useState<any[]>([]);
    const [settings, setSettings] = useState<any>(null);

    useEffect(() => {
        const fetchNavData = async () => {
            try {
                const [cRes, sRes] = await Promise.all([
                    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000'}/api/categories`),
                    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000'}/api/settings`),
                ]);
                if (cRes.ok) setCategories(await cRes.json());
                if (sRes.ok) setSettings(await sRes.json());
            } catch (e) { console.error("Navbar sync failed", e); }
        };
        fetchNavData();
    }, []);

    const navItems = useMemo(() => {
        if (categories.length > 0) {
            return [
                { name: 'Home', href: '/', hasDropdown: false },
                ...categories.filter(c => !c.parentId).slice(0, 8).map(c => ({
                    name: c.name,
                    href: `/shop?category=${encodeURIComponent(c.name)}`,
                    hasDropdown: true,
                    badge: undefined
                }))
            ];
        }
        return [
            { name: 'Home', href: '/', hasDropdown: false, badge: undefined },
            { name: 'Apple', href: '/shop?category=Apple', hasDropdown: true, badge: undefined },
            { name: 'Samsung', href: '/shop?category=Samsung', hasDropdown: true, badge: undefined },
            { name: 'Motorola', href: '/shop?category=Motorola', hasDropdown: true, badge: undefined },
            { name: 'Other Brands', href: '/shop?category=Other+Brands', hasDropdown: true, badge: 'NEW' },
            { name: 'WEGA CELL', href: '/shop?category=WEGA+CELL', hasDropdown: true, badge: undefined },
            { name: 'NCC', href: '/shop?category=NCC', hasDropdown: true, badge: undefined },
            { name: 'Speakers', href: '/shop?category=Speakers', hasDropdown: true, badge: undefined },
            { name: 'Tools', href: '/shop?category=Tools', hasDropdown: false, badge: 'NEW' },
            { name: 'Game Accessories', href: '/shop?category=Game+Accessories', hasDropdown: true, badge: 'NEW' }
        ];
    }, [categories]) as any[];

    // Context / Zustand State
    const cartItems = useCartStore((state) => state.items);
    const { user: authUser, logout } = useAuth();

    // Calculate cart totals safely after mount
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);

    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
    const cartTotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);

    // Close search dropdown if clicked outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsSearchActive(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const debouncedSearchQuery = useDebounce(searchQuery, 300);

    const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);
    const openTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleMouseEnter = (menuName: string) => {
        if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
        if (openTimeoutRef.current) clearTimeout(openTimeoutRef.current);
        openTimeoutRef.current = setTimeout(() => {
            setActiveMegaMenu(menuName);
        }, 500);
    };

    const handleMouseLeave = () => {
        if (openTimeoutRef.current) clearTimeout(openTimeoutRef.current);
        if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = setTimeout(() => {
            setActiveMegaMenu(null);
        }, 200);
    };

    const handleClick = (menuName: string) => {
        if (openTimeoutRef.current) clearTimeout(openTimeoutRef.current);
        if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
        setActiveMegaMenu(menuName);
    };

    // Filter real products from our 100-item dataset
    const filteredResults = useMemo(() => {
        if (!debouncedSearchQuery) return [];
        return generatedProducts
            .filter(item => item.title.toLowerCase().includes(debouncedSearchQuery.toLowerCase()))
            .slice(0, 6)
            .map(p => ({
                name: p.title,
                price: p.price,
                img: p.imageSrc
            }));
    }, [debouncedSearchQuery]);

    const [appleSubcat, setAppleSubcat] = useState('iPhone');

    // Apple Subcategory Data Mapping
    const appleData: Record<string, { title: string, links: (string | { name: string, badge?: string })[] }[]> = {
        'iPhone': [
            { title: 'New & Featured', links: [{ name: 'iPhone 17 Pro Max', badge: 'NEW' }, 'iPhone 17 Pro', 'iPhone 16 Pro Max', 'iPhone 16'] },
            { title: 'Legacy Models', links: ['iPhone 15 Pro', 'iPhone 14 Series', 'iPhone 13 / 13 Pro', 'iPhone 12 Series'] },
        ],
        'iPad': [
            { title: 'Pro Series', links: ['iPad Pro 13"', 'iPad Pro 11"'] },
            { title: 'Air & Mini', links: ['iPad Air 13"', 'iPad mini', 'iPad (10th Gen)'] },
        ],
        'Watch': [
            { title: 'Current Models', links: ['Series 10', 'Series Ultra', 'Series 9', 'Series SE'] },
        ],
        'Genuine Apple Parts': [
            { title: 'Components', links: ['Batteries', 'OLED Screens', 'Cameras', 'Taptic Engines'] }
        ],
        'AirPods': [
            { title: 'Headphones', links: ['AirPods Pro 2', 'AirPods Max', 'AirPods 3rd Gen'] }
        ]
    };

    const appleSubcategories = ['Genuine Apple Parts', 'iPhone', 'iPad', 'Watch', 'iPod', 'AirPods', 'iMac', 'MacBook Pro', 'Mac Mini', 'Mac Studio'];

    const appleMegaMenu = (
        <div className="flex w-full h-full min-h-[440px] animate-in fade-in slide-in-from-top-4 duration-500">
            {/* Left Sidebar */}
            <div className="w-1/5 bg-slate-50 border-r border-slate-100 p-8 flex flex-col gap-2">
                <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Apple Ecosystem</h3>
                {appleSubcategories.map(item => {
                    const isActive = appleSubcat === item;
                    return (
                        <div
                            key={item}
                            onMouseEnter={() => setAppleSubcat(item)}
                            className={`cursor-pointer text-[14px] font-bold px-3 py-2 rounded-lg transition-all flex items-center justify-between group/link
                            ${isActive ? 'bg-blue-50 text-brand border-l-4 border-brand' : 'text-slate-600 hover:text-brand hover:bg-slate-100 border-l-4 border-transparent'}`}
                        >
                            <span>{item}</span>
                            <span className={`material-symbols-outlined text-[16px] transition-all font-bold ${isActive ? 'opacity-100' : 'opacity-0 -translate-x-2 group-hover/link:opacity-100 group-hover/link:translate-x-0'}`}>chevron_right</span>
                        </div>
                    );
                })}
            </div>

            {/* Right Content Grid */}
            <div className="flex-1 p-10 grid grid-cols-2 md:grid-cols-3 gap-10 bg-white">
                {(appleData[appleSubcat] || []).map((group, idx) => (
                    <div className="space-y-6" key={idx}>
                        <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.15em] border-b border-slate-100 pb-3">{group.title}</h4>
                        <div className="flex flex-col gap-4">
                            {group.links.map((link, i) => {
                                const isObj = typeof link === 'object';
                                const name = isObj ? link.name : link as string;
                                const badge = isObj ? link.badge : null;
                                return (
                                    <Link key={i} href={`/shop?category=${encodeURIComponent(name)}`} className="text-[14px] font-bold text-slate-600 hover:text-brand transition-colors flex items-center gap-2">
                                        {name}
                                        {badge && <span className="bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-sm font-black uppercase tracking-tighter">{badge}</span>}
                                    </Link>
                                );
                            })}
                            <Link href={`/shop?category=${encodeURIComponent(appleSubcat)}`} className="text-[13px] font-black text-brand hover:underline mt-2 flex items-center gap-1">
                                View all {appleSubcat} <span className="material-symbols-outlined text-[14px] font-bold">arrow_forward</span>
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const InteractiveMegaMenu = ({
        brandTitle,
        categories,
        defaultActive
    }: {
        brandTitle: string,
        categories: {
            name: string,
            groups: { title: string, links: (string | { name: string, badge?: string })[] }[]
        }[],
        defaultActive: string
    }) => {
        const [activeSubCat, setActiveSubCat] = useState(defaultActive);
        const activeCategoryData = categories.find(c => c.name === activeSubCat) || categories[0] || { groups: [] };

        return (
            <div className="flex w-full h-full min-h-[440px] animate-in fade-in slide-in-from-top-4 duration-500">
                {/* Left Sidebar */}
                {categories.length > 0 && categories[0].name !== 'NONE' && (
                    <div className="w-1/5 bg-slate-50 border-r border-slate-100 p-8 flex flex-col gap-2">
                        <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">{brandTitle} Ecosystem</h3>
                        {categories.map(cat => {
                            const isActive = activeSubCat === cat.name;
                            return (
                                <div
                                    key={cat.name}
                                    onMouseEnter={() => setActiveSubCat(cat.name)}
                                    className={`cursor-pointer text-[14px] font-bold px-3 py-2 rounded-lg transition-all flex items-center justify-between group/link
                                    ${isActive ? 'bg-blue-50 text-brand border-l-4 border-brand' : 'text-slate-600 hover:text-brand hover:bg-slate-100 border-l-4 border-transparent'}`}
                                >
                                    <span>{cat.name}</span>
                                    <span className={`material-symbols-outlined text-[16px] transition-all font-bold ${isActive ? 'opacity-100' : 'opacity-0 -translate-x-2 group-hover/link:opacity-100 group-hover/link:translate-x-0'}`}>chevron_right</span>
                                </div>
                            )
                        })}
                    </div>
                )}

                {/* Right Content Grid */}
                <div className={`flex-1 p-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10 bg-white ${categories.length === 0 || categories[0].name === 'NONE' ? 'min-h-0' : ''}`}>
                    {activeCategoryData.groups.map((group, idx) => (
                        <div className="space-y-6" key={idx}>
                            <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.15em] border-b border-slate-100 pb-3">{group.title}</h4>
                            <div className="flex flex-col gap-4">
                                {group.links.map((link, i) => {
                                    const isObj = typeof link === 'object';
                                    const name = isObj ? link.name : link as string;
                                    const badge = isObj ? link.badge : null;
                                    return (
                                        <Link key={i} href={`/shop?category=${encodeURIComponent(name)}`} className="text-[14px] font-bold text-slate-600 hover:text-brand transition-colors flex items-center gap-2">
                                            {name}
                                            {badge && <span className="bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-sm font-black uppercase tracking-tighter">{badge}</span>}
                                        </Link>
                                    );
                                })}
                                <Link href={`/shop?category=${encodeURIComponent(activeSubCat !== 'NONE' ? activeSubCat : brandTitle)}`} className="text-[13px] font-black text-brand hover:underline mt-2 flex items-center gap-1">
                                    View all <span className="material-symbols-outlined text-[14px] font-bold">arrow_forward</span>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const samsungMegaMenu = <InteractiveMegaMenu
        brandTitle="Samsung"
        defaultActive="S Series"
        categories={[
            { name: 'S Series', groups: [{ title: 'Current Generation', links: ['S24 Ultra', 'S24+', 'S24', 'S23 Ultra'] }] },
            { name: 'Z Series', groups: [{ title: 'Foldables', links: ['Z Fold 6', 'Z Flip 6', 'Z Fold 5', 'Z Flip 5'] }] },
            { name: 'A Series', groups: [{ title: 'Budget Friendly', links: ['A54 5G', 'A34', 'A14', 'A04'] }] },
            { name: 'Note Series', groups: [{ title: 'Legacy Note', links: ['Note 20 Ultra', 'Note 20', 'Note 10+', 'Note 10'] }] }
        ]}
    />;

    const motorolaMegaMenu = <InteractiveMegaMenu
        brandTitle="Motorola"
        defaultActive="Moto 2026 Series"
        categories={[
            { name: 'Moto 2026 Series', groups: [{ title: '2026 Models', links: ['Moto G Play 2026'] }] },
            { name: 'Moto 2025 Series', groups: [{ title: '2025 Models', links: [{ name: 'Moto G 5G 2025', badge: 'NEW' }, { name: 'Moto G Power 5G 2025', badge: 'NEW' }, 'Moto G Stylus 5G 2025'] }] },
            { name: 'Moto 2024 Series', groups: [{ title: '2024 Models', links: ['Moto G Stylus 5G 2024 (XT2419)', 'Moto G Play 2024 (XT2413)', 'Moto G 5G 2024 (XT2417)'] }] },
            { name: 'Moto 2023 Series', groups: [{ title: '2023 Models', links: ['Moto G Power 5G 2023 (XT2311-3)', 'Moto G Stylus 5G 2023 (XT2315-5)', 'Moto G 5G 2023 (XT2313-6)', 'Moto G Pure 2023', 'Moto G Play 2023 (XT2271-5)'] }] },
            { name: 'Moto 2022 Series', groups: [{ title: '2022 Models', links: ['Moto G Stylus 4G 2022 (XT2211) / G Stylus 5G 2022 (XT2215)', 'Moto G 5G 2022 (XT2213)'] }] },
            { name: 'Moto 2021 Series', groups: [{ title: '2021 Models', links: ['Moto G Play 2021', 'Moto G Power 2021', 'Moto G Stylus 2021'] }] }
        ]}
    />;

    const gameMegaMenu = <InteractiveMegaMenu
        brandTitle="Gaming"
        defaultActive="NONE"
        categories={[
            { name: 'NONE', groups: [{ title: 'Consoles & Accessories', links: ['Playstation 5', 'Nintendo Switch 2', 'Nintendo Switch', 'Xbox One S', 'Xbox One X'] }] }
        ]}
    />;

    const otherBrandsMegaMenu = <InteractiveMegaMenu
        brandTitle="Other Brands"
        defaultActive="TCL"
        categories={[
            { name: 'TCL', groups: [{ title: 'Models', links: ['TCL K32', 'TCL 50XE', 'TCL 50XL', 'TCL Stylus'] }] },
            { name: 'OnePlus', groups: [{ title: 'Models', links: ['N300', 'N30', 'N20', 'N200', 'N100', 'N10'] }] },
            { name: 'Google Pixel', groups: [{ title: 'Models', links: ['Pixel 9 Pro', 'Pixel 8 Pro', 'Pixel 7 Pro', 'Pixel 4A XL', 'Pixel 4 XL', 'Pixel 4A', 'Pixel 4', 'Pixel 3 XL', 'Pixel 3A'] }] },
            { name: 'Revvl', groups: [{ title: 'Models', links: ['Revvl 4 Plus', 'Revvl 7'] }] },
            { name: 'Nokia', groups: [{ title: 'Models', links: ['Nokia G310'] }] }
        ]}
    />;

    const wegaCellMenu = <InteractiveMegaMenu
        brandTitle="WEGA CELL"
        defaultActive="NONE"
        categories={[
            { name: 'NONE', groups: [{ title: 'Accessories', links: ['Home Charger', 'Car Charger', 'Aux Cable', 'Ear Phone', 'Data Cable'] }] }
        ]}
    />;

    const nccMenu = <InteractiveMegaMenu
        brandTitle="NCC"
        defaultActive="NONE"
        categories={[
            { name: 'NONE', groups: [{ title: 'Accessories', links: ['Wireless Earbuds', 'Car Chargers', 'Power Banks', 'Cables', 'Speaker'] }] }
        ]}
    />;

    const speakersMenu = <InteractiveMegaMenu
        brandTitle="Speakers"
        defaultActive="NONE"
        categories={[
            { name: 'NONE', groups: [{ title: 'Brands', links: ['FOL Speakers', 'Dolphin Speaker’s'] }] }
        ]}
    />;

    const allCategoriesMenu = (
        <div className="p-8 grid grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-top-4 duration-500">
            {[
                { name: 'Cables', icon: 'cable', color: 'bg-blue-50 text-blue-600' },
                { name: 'Car Chargers', icon: 'directions_car', color: 'bg-orange-50 text-orange-600' },
                { name: 'Power Banks', icon: 'battery_charging_full', color: 'bg-green-50 text-green-600' },
                { name: 'Wireless Earbuds', icon: 'headphones', color: 'bg-purple-50 text-purple-600' }
            ].map(cat => (
                <Link
                    key={cat.name}
                    href={`/shop?category=${cat.name}`}
                    className="bg-white rounded-2xl p-6 border border-slate-100 hover:border-brand hover:shadow-xl transition-all duration-300 group flex flex-col items-center text-center gap-4"
                >
                    <div className={`w-14 h-14 ${cat.color} rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform`}>
                        <span className="material-symbols-outlined text-[28px]">{cat.icon}</span>
                    </div>
                    <span className="font-bold text-slate-800 group-hover:text-brand transition-colors uppercase tracking-widest text-xs">{cat.name}</span>
                </Link>
            ))
            }
        </div >
    );

    return (
        <header className="w-full bg-white relative z-50 shadow-sm">
            {/* Top Bar */}
            <div className="bg-gray-50 border-b border-gray-200 text-sm py-2 hidden md:block">
                <div className="container mx-auto px-4 flex justify-between items-center">
                    <p className="text-gray-500">Welcome to iShine Wireless - Premium Repair Parts</p>
                    <div className="flex gap-4 text-gray-500">
                        <Link href="/contact" className="hover:text-brand transition">Store Locator</Link>
                        <Link href="/account" className="hover:text-brand transition">Track Order</Link>
                        <span className="hover:text-brand transition cursor-pointer">English | USD</span>
                    </div>
                </div>
            </div>

            {/* Main Header / Search */}
            <div className="container mx-auto px-4 py-4 md:py-6 flex items-center justify-between gap-4 md:gap-8">

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setIsMobileMenuOpen(true)}
                    className="md:hidden text-gray-800 hover:text-brand transition"
                >
                    <span className="material-symbols-outlined text-[28px]">menu</span>
                </button>

                <Link href="/" className="text-2xl md:text-3xl font-bold text-brand tracking-tight shrink-0">
                    iShine Wireless<span className="text-gray-800">.</span>
                </Link>

                {/* Desktop/Tablet Search */}
                <div className="hidden md:flex flex-grow w-full max-w-2xl relative" ref={searchRef}>
                    <input
                        type="text"
                        placeholder="Search for screens, batteries, tools..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setIsSearchActive(true);
                        }}
                        onFocus={() => setIsSearchActive(true)}
                        className="w-full border border-gray-300 rounded-full py-3 px-6 pr-12 text-gray-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
                    />
                    <button className="absolute right-4 top-3 text-gray-400 hover:text-brand transition">
                        <span className="material-symbols-outlined text-[24px]">search</span>
                    </button>

                    {/* Quick Results Dropdown */}
                    {isSearchActive && searchQuery.length > 0 && (
                        <div className="absolute top-14 left-0 w-full bg-white shadow-xl rounded-xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                            {filteredResults.length > 0 ? (
                                <div className="max-h-[300px] overflow-y-auto">
                                    <h4 className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-50 border-b border-slate-100">Top Matches</h4>
                                    {filteredResults.map((res, i) => (
                                        <Link href="/shop" key={i} onClick={() => setIsSearchActive(false)} className="flex items-center gap-4 p-3 hover:bg-slate-50 transition-colors border-b border-slate-50 group">
                                            <div className="w-10 h-10 bg-slate-100 rounded-md p-1 shrink-0 group-hover:bg-white transition-colors">
                                                <img src={res.img} alt={res.name} className="w-full h-full object-contain mix-blend-multiply" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-sm font-bold text-slate-800 group-hover:text-brand transition-colors line-clamp-1">{res.name}</p>
                                                <p className="text-xs text-brand font-semibold">{res.price}</p>
                                            </div>
                                        </Link>
                                    ))}
                                    <Link href="/shop" className="block w-full text-center py-3 text-sm font-bold text-brand hover:bg-brand hover:text-white transition-colors">
                                        View all results for "{searchQuery}"
                                    </Link>
                                </div>
                            ) : (
                                <div className="p-6 text-center text-slate-500 text-sm">
                                    No products found for "{searchQuery}".
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Right Action Icons */}
                <div className="flex items-center gap-4 md:gap-6 shrink-0 text-gray-800">
                    {mounted && authUser && (authUser.role === 'ADMIN' || authUser.role === 'admin') && (
                        <Link
                            href="/admin"
                            className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-brand transition-all border border-slate-800 shadow-md group"
                        >
                            <span className="material-symbols-outlined text-[20px] group-hover:rotate-45 transition-transform duration-500">settings</span>
                            <span className="text-xs font-black uppercase tracking-widest">ERP Master</span>
                        </Link>
                    )}

                    {mounted && authUser ? (
                        <div className="flex items-center gap-4">
                            <Link href="/account" className="hidden md:flex items-center gap-2 cursor-pointer hover:text-brand transition">
                                <span className="material-symbols-outlined text-[28px]">person</span>
                                <div className="text-sm leading-tight">
                                    <span className="text-gray-400 text-xs block truncate w-16">{authUser.firstName}</span>Account
                                </div>
                            </Link>
                            <button
                                onClick={() => logout()}
                                className="hidden md:flex items-center gap-2 text-red-500 hover:text-red-700 transition"
                            >
                                <span className="material-symbols-outlined text-[24px]">logout</span>
                            </button>
                        </div>
                    ) : (
                        <Link href="/login" className="hidden md:flex items-center gap-2 cursor-pointer hover:text-brand transition">
                            <span className="material-symbols-outlined text-[28px]">person</span>
                            <div className="text-sm leading-tight">
                                <span className="text-gray-400 text-xs block">Account</span>Sign In
                            </div>
                        </Link>
                    )}
                    <Link href="/cart" className="flex items-center gap-1 md:gap-2 cursor-pointer hover:text-brand transition">
                        <div className="relative">
                            <span className="material-symbols-outlined text-[28px]">shopping_cart</span>
                            {mounted && cartCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-brand text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">{cartCount}</span>
                            )}
                        </div>
                        <div className="text-sm leading-tight hidden md:block">
                            <span className="text-gray-400 text-xs block">Total</span>
                            {mounted ? `$${cartTotal}` : "$0.00"}
                        </div>
                    </Link>
                </div>
            </div>

            {/* Mobile Search Bar (Visible only on mobile) */}
            <div className="md:hidden px-4 pb-4">
                <div className="relative w-full">
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full border border-gray-300 rounded-full py-2.5 px-5 pr-10 text-sm text-gray-800 focus:outline-none focus:border-brand"
                    />
                    <button className="absolute right-3 top-2 text-gray-400">
                        <span className="material-symbols-outlined text-[20px]">search</span>
                    </button>
                </div>
            </div>

            {/* Categories / Navigation Menu (Desktop Only) */}
            <div className="bg-white border-y border-gray-200 hidden md:block relative">
                <div className="container mx-auto px-4 h-14 flex items-center">
                    {/* All Categories Button */}
                    <div
                        className="h-full border-r border-gray-100 relative group"
                        onMouseEnter={() => handleMouseEnter('all-categories')}
                        onMouseLeave={handleMouseLeave}
                    >
                        <button className="h-full bg-slate-900 text-white px-6 flex items-center gap-3 font-black text-[13px] tracking-[0.1em] hover:bg-brand transition-all mr-6">
                            <span className="material-symbols-outlined text-[20px]">menu</span>
                            ALL CATEGORIES
                        </button>
                        {activeMegaMenu === 'all-categories' && allCategoriesMenu}
                    </div>

                    {/* Navigation Items */}
                    <nav className="flex-1 flex flex-row items-center whitespace-nowrap overflow-visible gap-6 h-full">
                        {navItems.map((item, index) => (
                            <div
                                key={index}
                                className="relative flex items-center h-full group"
                                onMouseEnter={() => item.hasDropdown && handleMouseEnter(item.name)}
                                onMouseLeave={handleMouseLeave}
                            >
                                <Link
                                    href={item.href}
                                    onClick={() => item.hasDropdown ? handleClick(item.name) : undefined}
                                    className="relative flex items-center gap-1 text-[15px] font-bold text-gray-800 hover:text-[#2ea4d5] transition-colors py-2"
                                >
                                    {item.name}
                                    {item.hasDropdown && <ChevronDown className="w-4 h-4 ml-0.5" strokeWidth={2.5} />}
                                    {item.badge && (
                                        <span className="bg-red-500 text-white text-[9px] px-1 absolute -top-1.5 -right-3 rounded flex items-center justify-center min-w-[24px] h-3.5 leading-none font-bold">
                                            {item.badge}
                                        </span>
                                    )}
                                </Link>
                            </div>
                        ))}
                    </nav>
                </div>

                {/* Full-Width Mega Menu Panel */}
                <div
                    className={`absolute top-full left-0 w-full bg-white shadow-[0_15px_40px_-15px_rgba(0,0,0,0.15)] border-t border-slate-200 z-[60] transition-all duration-300 ease-out transform ${activeMegaMenu && activeMegaMenu !== 'all-categories' ? 'opacity-100 translate-y-0 visible' : 'opacity-0 -translate-y-2 invisible pointer-events-none'
                        }`}
                    onMouseEnter={() => {
                        if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
                        if (activeMegaMenu && activeMegaMenu !== 'all-categories') setActiveMegaMenu(activeMegaMenu);
                    }}
                    onMouseLeave={handleMouseLeave}
                >
                    <div className="container mx-auto">
                        {activeMegaMenu === 'Apple' && appleMegaMenu}
                        {activeMegaMenu === 'Samsung' && samsungMegaMenu}
                        {activeMegaMenu === 'Motorola' && motorolaMegaMenu}
                        {activeMegaMenu === 'Other Brands' && otherBrandsMegaMenu}
                        {activeMegaMenu === 'WEGA CELL' && wegaCellMenu}
                        {activeMegaMenu === 'NCC' && nccMenu}
                        {activeMegaMenu === 'Speakers' && speakersMenu}
                        {activeMegaMenu === 'Game Accessories' && gameMegaMenu}
                    </div>
                </div>
            </div>

            {/* Mobile Drawer Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-[60] md:hidden animate-in fade-in"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Mobile Side Drawer (High Performance Slide-out) */}
            <div className={`fixed inset-y-0 left-0 w-[300px] bg-white z-[70] shadow-2xl transform transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] md:hidden flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-4 border-b border-gray-100 flex items-center justify-between shadow-sm">
                    <span className="text-xl font-bold text-brand">Menu</span>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-400 hover:text-brand bg-gray-50 rounded-full p-1">
                        <span className="material-symbols-outlined text-[24px]">close</span>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                    <nav className="p-4 flex flex-col gap-2">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 mt-2">Menu</p>
                        {navItems.map(item => (
                            <Link key={item.name} href={item.href} onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-between text-sm font-semibold text-gray-800 p-3 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-colors">
                                <span className="flex items-center gap-2 relative mt-1">
                                    {item.name}
                                    {item.badge && <span className="bg-red-500 text-white text-[9px] px-1 absolute -top-1.5 -right-6 rounded h-3.5 flex items-center justify-center font-bold">{item.badge}</span>}
                                </span>
                                {item.hasDropdown ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <span className="material-symbols-outlined text-[18px] text-gray-400">chevron_right</span>}
                            </Link>
                        ))}

                        <div className="my-4 border-t border-gray-100"></div>

                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">My Account</p>
                        {mounted && authUser ? (
                            <>
                                {(authUser.role === 'ADMIN' || authUser.role === 'admin') && (
                                    <Link href="/admin" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-bold text-[#2ea4d5] p-3 rounded-lg bg-blue-50 border border-blue-100 mb-2">
                                        <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
                                        ERP Master Panel
                                    </Link>
                                )}
                                <Link href="/account" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-semibold text-gray-800 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                                    <span className="material-symbols-outlined text-[20px] text-brand">dashboard</span>
                                    Dashboard
                                </Link>
                                <button onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="w-full flex items-center gap-3 text-sm font-semibold text-gray-800 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                                    <span className="material-symbols-outlined text-[20px] text-brand">logout</span>
                                    Logout
                                </button>
                            </>
                        ) : (
                            <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-semibold text-gray-800 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                                <span className="material-symbols-outlined text-[20px] text-brand">login</span>
                                Sign In
                            </Link>
                        )}
                        <Link href="/account/orders/123" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-semibold text-gray-800 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                            <span className="material-symbols-outlined text-[20px] text-brand">local_shipping</span>
                            Track Order
                        </Link>
                        <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-semibold text-gray-800 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                            <span className="material-symbols-outlined text-[20px] text-brand">support_agent</span>
                            Support
                        </Link>
                    </nav>
                </div>
            </div>
        </header>
    );
}
