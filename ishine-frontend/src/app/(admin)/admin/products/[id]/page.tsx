'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/useAuthStore';

interface Category {
    id: string | number;
    name: string;
    slug: string;
    parentId: string | number | null;
}

export default function EditProductPage() {
    const router = useRouter();
    const params = useParams();
    const productId = params.id;
    const { token } = useAuthStore();

    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

    // Taxonomy State
    const [allCategories, setAllCategories] = useState<Category[]>([]);
    const [brands, setBrands] = useState<string[]>([]);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        sku: '',
        brand: '',
        rootCategory: '',
        subCategory: '',
        targetModel: '',
        description: '',
        price: '',
        wholesalePrice: '',
        costPrice: '',
        badge: '',
        badgeColor: 'blue',
        stockCount: '0',
        lowStockThreshold: '5',
        imageSrc: '',
        compatibility: '',
        isActive: true
    });

    // 1. Fetch Taxonomies & Product Data
    useEffect(() => {
        const loadInitialData = async () => {
            if (!token || !productId) return;

            setIsLoading(true);
            try {
                // Fetch Categories, Brands, and the Product itself
                const [catRes, brandRes, prodRes] = await Promise.all([
                    fetch(`${API_URL}/api/admin/taxonomy/categories`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    }),
                    fetch(`${API_URL}/api/admin/taxonomy/brands`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    }),
                    fetch(`${API_URL}/api/products/${productId}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    })
                ]);

                const categoriesData = catRes.ok ? await catRes.json() : [];
                const brandsData = brandRes.ok ? await brandRes.json() : [];
                const productData = prodRes.ok ? await prodRes.json() : null;

                setAllCategories(categoriesData);
                setBrands(brandsData);

                if (productData) {
                    // Map product data to form data
                    const img = Array.isArray(productData.images)
                        ? productData.images[0]
                        : (typeof productData.images === 'string' && productData.images.startsWith('[') ? JSON.parse(productData.images)[0] : productData.images);

                    // Determine category hierarchy
                    let rootId = '';
                    let subId = '';
                    let targetId = '';

                    const currentCatId = productData.categoryId;
                    const cat = categoriesData.find((c: any) => String(c.id) === String(currentCatId));

                    if (cat) {
                        if (!cat.parentId) {
                            rootId = String(cat.id);
                        } else {
                            const parent = categoriesData.find((c: any) => String(c.id) === String(cat.parentId));
                            if (parent && !parent.parentId) {
                                rootId = String(parent.id);
                                subId = String(cat.id);
                            } else if (parent && parent.parentId) {
                                const grandParent = categoriesData.find((c: any) => String(c.id) === String(parent.parentId));
                                if (grandParent) {
                                    rootId = String(grandParent.id);
                                    subId = String(parent.id);
                                    targetId = String(cat.id);
                                }
                            }
                        }
                    }

                    setFormData({
                        title: productData.name || '',
                        sku: productData.sku || '',
                        brand: String(productData.brandId || ''), // Ideally we map by name if using existing selects
                        rootCategory: rootId,
                        subCategory: subId,
                        targetModel: targetId,
                        description: productData.description || '',
                        price: String(productData.retailPrice || '0'),
                        wholesalePrice: String(productData.wholesalePrice || '0'),
                        costPrice: String(productData.costPrice || '0'),
                        badge: productData.warranty || '',
                        badgeColor: 'blue',
                        stockCount: String(productData.stock || '0'),
                        lowStockThreshold: String(productData.lowStockThreshold || '5'),
                        imageSrc: img || '',
                        compatibility: productData.compatibility || '',
                        isActive: productData.isActive
                    });
                } else {
                    toast.error("Product not found");
                    router.push('/admin/products');
                }
            } catch (error) {
                console.error("Failed to load product edit data:", error);
                toast.error("Server connection error");
            } finally {
                setIsLoading(false);
            }
        };

        loadInitialData();
    }, [token, productId, router]);

    // Derived Categories for Selects
    const rootCategories = allCategories.filter(c => !c.parentId);
    const subCategories = allCategories.filter(c => String(c.parentId) === formData.rootCategory);
    const modelCategories = allCategories.filter(c => String(c.parentId) === formData.subCategory);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target as any;
        const val = type === 'checkbox' ? (e.target as any).checked : value;
        setFormData(prev => ({ ...prev, [name]: val }));

        if (name === 'rootCategory') setFormData(prev => ({ ...prev, subCategory: '', targetModel: '' }));
        if (name === 'subCategory') setFormData(prev => ({ ...prev, targetModel: '' }));
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const finalCategoryId = formData.targetModel || formData.subCategory || formData.rootCategory;

            const payload = {
                name: formData.title,
                sku: formData.sku,
                brandId: parseInt(formData.brand) || null,
                description: formData.description,
                wholesalePrice: parseFloat(formData.wholesalePrice),
                retailPrice: parseFloat(formData.price),
                costPrice: parseFloat(formData.costPrice) || null,
                stock: parseInt(formData.stockCount),
                lowStockThreshold: parseInt(formData.lowStockThreshold),
                images: JSON.stringify([formData.imageSrc]),
                categoryId: parseInt(finalCategoryId as string) || null,
                compatibility: formData.compatibility,
                warranty: formData.badge,
                isActive: formData.isActive
            };

            const res = await fetch(`${API_URL}/api/admin/products/${productId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error('Update failed');

            toast.success('Inventory state updated successfully!');
            router.push('/admin/products');
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[600px] gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0B4182]"></div>
                <p className="text-slate-500 font-bold">Synchronizing Product Data...</p>
            </div>
        );
    }

    return (
        <div className="max-h-[90vh] overflow-y-auto pr-1">
            <form onSubmit={handleUpdate} className="space-y-8 max-w-5xl mx-auto pb-20 mt-4 md:mt-0 animate-in slide-in-from-bottom-4 duration-700">
            {/* Action Bar */}
            <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border border-slate-200 px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center rounded-xl shadow-lg mb-8 gap-4">
                <div className="flex items-center gap-4">
                    <Link href="/admin/products" className="text-slate-400 hover:text-[#0B4182] transition rounded-full hover:bg-slate-100 p-2">
                        <span className="material-symbols-outlined text-[24px]">arrow_back</span>
                    </Link>
                    <div>
                        <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Modify Inventory Unit</h1>
                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-[0.2em]">Editing: {formData.sku}</p>
                    </div>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="flex items-center gap-2 mr-4 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
                        <span className="text-xs font-bold text-slate-500 uppercase">Live Visibility</span>
                        <input
                            type="checkbox"
                            name="isActive"
                            checked={formData.isActive}
                            onChange={handleChange}
                            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="flex-1 md:flex-none justify-center px-8 py-2.5 rounded-lg bg-[#0B4182] text-white font-black hover:bg-[#09356A] transition shadow-md flex items-center gap-2 text-sm disabled:opacity-70 whitespace-nowrap"
                    >
                        <span className="material-symbols-outlined text-[18px]">{isSaving ? 'sync' : 'save'}</span>
                        {isSaving ? 'Syncing...' : 'Push Updates'}
                    </button>
                </div>
            </div>

            {/* Core Info */}
            <section className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2 border-b border-slate-50 pb-4 uppercase tracking-widest text-[13px]">
                    <span className="material-symbols-outlined text-blue-600">identity_platform</span>
                    Unit Identity
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="col-span-2">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Display Name</label>
                        <input name="title" value={formData.title} onChange={handleChange} required type="text" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-[#0B4182] font-bold shadow-inner" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Internal SKU</label>
                        <input name="sku" value={formData.sku} disabled type="text" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-slate-500 font-mono text-sm cursor-not-allowed uppercase" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Brand Ecosystem</label>
                        <select name="brand" value={formData.brand} onChange={handleChange} required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none font-bold">
                            <option value="">Choose Brand</option>
                            {brands.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                    </div>

                    <div className="col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Primary Line</label>
                            <select name="rootCategory" value={formData.rootCategory} onChange={handleChange} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold">
                                <option value="">Select Root</option>
                                {rootCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Segment</label>
                            <select name="subCategory" value={formData.subCategory} onChange={handleChange} disabled={!formData.rootCategory} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold disabled:opacity-50">
                                <option value="">Select Segment</option>
                                {subCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Model Target</label>
                            <select name="targetModel" value={formData.targetModel} onChange={handleChange} disabled={!formData.subCategory} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold disabled:opacity-50">
                                <option value="">Select Model</option>
                                {modelCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing & Stock */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                    <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2 border-b border-slate-50 pb-4 uppercase tracking-widest text-[13px]">
                        <span className="material-symbols-outlined text-green-600">currency_exchange</span>
                        Revenue Logic
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">B2B Wholesale Price ($)</label>
                            <input name="wholesalePrice" value={formData.wholesalePrice} onChange={handleChange} required type="number" step="0.01" className="w-full bg-green-50/30 border border-green-100 rounded-xl px-4 py-3 text-green-700 font-black text-lg focus:outline-none focus:border-green-500" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Consumer Retail Price ($)</label>
                            <input name="price" value={formData.price} onChange={handleChange} required type="number" step="0.01" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:outline-none" />
                        </div>
                    </div>
                </section>

                <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                    <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2 border-b border-slate-50 pb-4 uppercase tracking-widest text-[13px]">
                        <span className="material-symbols-outlined text-amber-600">warehouse</span>
                        Live Inventory
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">On-Hand Quantity</label>
                            <input name="stockCount" value={formData.stockCount} onChange={handleChange} required type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-black text-lg focus:outline-none focus:border-amber-500" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Low Stock Threshold</label>
                            <input name="lowStockThreshold" value={formData.lowStockThreshold} onChange={handleChange} type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:outline-none" />
                        </div>
                    </div>
                </section>
            </div>

            {/* Media & Details */}
            <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2 border-b border-slate-50 pb-4 uppercase tracking-widest text-[13px]">
                    <span className="material-symbols-outlined text-purple-600">imagesmode</span>
                    Media Asset Mapping
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="col-span-1">
                        <div className="aspect-square bg-slate-100 rounded-2xl border border-dashed border-slate-300 flex items-center justify-center overflow-hidden p-4">
                            {formData.imageSrc ? (
                                <img src={formData.imageSrc} alt="Preview" className="max-w-full max-h-full object-contain mix-blend-multiply" />
                            ) : (
                                <span className="material-symbols-outlined text-slate-300 text-4xl">add_photo_alternate</span>
                            )}
                        </div>
                    </div>
                    <div className="col-span-2 space-y-4">
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Primary Image URL (CDN)</label>
                            <input name="imageSrc" value={formData.imageSrc} onChange={handleChange} required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium text-sm focus:outline-none focus:border-purple-500" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Administrative Warranty Badge</label>
                            <input name="badge" value={formData.badge} onChange={handleChange} type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold text-sm focus:outline-none" placeholder="e.g. Life-Time Warranty" />
                        </div>
                    </div>
                    <div className="col-span-3">
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Technical Specifications / Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} rows={5} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium shadow-inner focus:outline-none focus:border-blue-500"></textarea>
                    </div>
                </div>
            </section>
            </form>
        </div>
    );
}
