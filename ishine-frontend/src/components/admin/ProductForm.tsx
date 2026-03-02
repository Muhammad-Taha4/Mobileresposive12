'use client';

import React, { useState, useEffect, useRef, useTransition } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

interface Category {
    id: string;
    name: string;
    slug: string;
    parentId: string | null;
}

interface Brand {
    id: number;
    name: string;
    slug: string;
}

const slugify = (value: string) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

interface ProductFormProps {
    productId?: number | null;
    onSuccess: () => void;
    onCancel: () => void;
}

function CreatableSelect({
    label,
    options,
    value,
    onChange,
    placeholder,
    disabled = false,
}: {
    label: string;
    options: { value: string; label: string }[];
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
    disabled?: boolean;
}) {
    const [inputVal, setInputVal] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const selectedLabel = options.find((o) => o.value === value)?.label || value;

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const filtered = options.filter((o) => o.label.toLowerCase().includes(inputVal.toLowerCase()));
    const showCreate = inputVal.length > 1 && !options.find((o) => o.label.toLowerCase() === inputVal.toLowerCase());

    return (
        <div ref={ref} className="relative">
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">{label}</label>
            <div
                onClick={() => !disabled && setIsOpen(!isOpen)}
                className={`w-full flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 cursor-pointer transition-all ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-[#0B4182]/50'} ${isOpen ? 'border-[#0B4182] ring-1 ring-[#0B4182]' : ''}`}
            >
                <span className={`font-medium text-sm ${value ? 'text-slate-900' : 'text-slate-400'}`}>
                    {value ? selectedLabel : placeholder || `Select ${label}`}
                </span>
                <span className="material-symbols-outlined text-slate-400 text-[18px]">{isOpen ? 'expand_less' : 'expand_more'}</span>
            </div>

            {isOpen && !disabled && (
                <div className="absolute z-50 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
                    <div className="p-2 border-b border-slate-100">
                        <input
                            type="text"
                            autoFocus
                            value={inputVal}
                            onChange={(e) => setInputVal(e.target.value)}
                            placeholder="Search or type to create..."
                            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0B4182] font-medium"
                        />
                    </div>
                    <ul className="max-h-52 overflow-y-auto">
                        {filtered.length === 0 && !showCreate && <li className="px-4 py-3 text-sm text-slate-400 italic">No results found.</li>}
                        {filtered.map((o) => (
                            <li
                                key={o.value}
                                onClick={() => {
                                    onChange(o.value);
                                    setIsOpen(false);
                                    setInputVal('');
                                }}
                                className={`px-4 py-2.5 text-sm cursor-pointer font-medium hover:bg-blue-50 hover:text-[#0B4182] transition-colors ${o.value === value ? 'bg-blue-50 text-[#0B4182] font-bold' : 'text-slate-700'}`}
                            >
                                {o.label}
                            </li>
                        ))}
                        {showCreate && (
                            <li
                                onClick={() => {
                                    onChange(inputVal);
                                    setIsOpen(false);
                                    setInputVal('');
                                }}
                                className="px-4 py-2.5 text-sm cursor-pointer font-bold text-[#2ea4d5] hover:bg-blue-50 flex items-center gap-2 border-t border-slate-100"
                            >
                                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                                Create "{inputVal}"
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}

interface ImageItem {
    file?: File;
    url: string;
}

function ImageUploader({
    images,
    onImagesChange,
}: {
    images: ImageItem[];
    onImagesChange: (items: ImageItem[]) => void;
}) {
    const [isDragging, setIsDragging] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    const handleFiles = (files: FileList | null) => {
        if (!files || files.length === 0) return;

        const incoming = Array.from(files);
        const slotsLeft = Math.max(0, 8 - images.length);
        if (slotsLeft === 0) {
            toast.error('Maximum 8 images are allowed');
            return;
        }

        const selected = incoming.slice(0, slotsLeft);
        const newImages: ImageItem[] = selected.map(file => ({
            file,
            url: URL.createObjectURL(file)
        }));

        onImagesChange([...images, ...newImages].slice(0, 8));
    };

    return (
        <div className="space-y-4">
            <label className="block text-xs font-bold text-slate-400 uppercase">Product Media Gallery</label>

            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide min-h-[80px]">
                {images.map((item, i) => (
                    <div key={item.url + i} className="relative shrink-0 w-20 h-20 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden group">
                        <img src={item.url} alt={`Preview ${i}`} className="w-full h-full object-contain p-1" />
                        <button
                            type="button"
                            onClick={() => {
                                if (item.file) URL.revokeObjectURL(item.url);
                                onImagesChange(images.filter((_, idx) => idx !== i));
                            }}
                            className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <span className="material-symbols-outlined text-[12px]">close</span>
                        </button>
                    </div>
                ))}
                {images.length < 8 && (
                    <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="shrink-0 w-20 h-20 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-400 hover:border-[#0B4182] hover:text-[#0B4182] transition-colors"
                    >
                        <span className="material-symbols-outlined">add_a_photo</span>
                    </button>
                )}
            </div>

            <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${isDragging ? 'border-[#0B4182] bg-blue-50' : 'border-slate-200 bg-slate-50/50'}`}
            >
                <p className="text-xs text-slate-400 font-medium">Drag and drop images to upload (Max 8)</p>
            </div>
            <input type="file" ref={fileRef} multiple accept="image/*" className="hidden" onChange={(e) => handleFiles(e.target.files)} />
        </div>
    );
}

export default function ProductForm({ productId, onSuccess, onCancel }: ProductFormProps) {
    const router = useRouter();
    const { token } = useAuthStore();
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [allCategories, setAllCategories] = useState<Category[]>([]);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [productImages, setProductImages] = useState<ImageItem[]>([]);
    const [isPending, startTransition] = useTransition();

    const [formData, setFormData] = useState({
        title: '', sku: '', brandId: '', rootCategory: '', subCategory: '', targetModel: '',
        description: '', price: '', wholesalePrice: '', costPrice: '', badge: '',
        stockCount: '25', lowStockThreshold: '10', compatibility: '',
    });

    useEffect(() => {
        const fetchTaxonomy = async () => {
            if (!token) return;
            try {
                const [cRes, bRes] = await Promise.all([
                    fetch(`${API_URL}/api/admin/taxonomy/categories`, { headers: { Authorization: `Bearer ${token}` } }),
                    fetch(`${API_URL}/api/admin/taxonomy/brands`, { headers: { Authorization: `Bearer ${token}` } }),
                ]);
                if (cRes.ok) setAllCategories(await cRes.json());
                if (bRes.ok) setBrands(await bRes.json());
            } catch (err) { toast.error('Taxonomy sync failed'); }
        };
        fetchTaxonomy();
    }, [token]);

    useEffect(() => {
        const fetchProduct = async () => {
            if (!productId || !token) return;
            setIsLoading(true);
            try {
                const res = await fetch(`${API_URL}/api/admin/products/${productId}`, { headers: { Authorization: `Bearer ${token}` } });
                const p = await res.json();
                if (res.ok) {
                    setFormData({
                        title: p.name || '', sku: p.sku || '', brandId: p.brandId ? String(p.brandId) : '',
                        rootCategory: p.categoryId ? String(p.categoryId) : '', subCategory: '', targetModel: '',
                        description: p.description || '', price: p.retailPrice ? String(p.retailPrice) : '',
                        wholesalePrice: p.wholesalePrice ? String(p.wholesalePrice) : '', costPrice: p.costPrice ? String(p.costPrice) : '',
                        badge: p.warranty || '', stockCount: String(p.stock || 0), lowStockThreshold: String(p.lowStockAlert || 5),
                        compatibility: p.compatibility || '',
                    });
                    const existingImages: ImageItem[] = (Array.isArray(p.images) ? p.images : []).map((url: string) => ({
                        url: url.startsWith('http') ? url : `${API_URL}${url}`
                    }));
                    setProductImages(existingImages);
                } else if (res.status === 401) {
                    useAuthStore.getState().logout();
                    router.push('/login');
                }
            } catch (err) {
                toast.error('Product load failed');
            } finally {
                setIsLoading(false);
            }
        };
        fetchProduct();
    }, [productId, token, router]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        startTransition(async () => {
            try {
                const submissionData = new FormData();
                submissionData.append('name', formData.title);
                submissionData.append('sku', formData.sku);
                submissionData.append('brandId', formData.brandId || '');
                submissionData.append('categoryId', formData.targetModel || formData.subCategory || formData.rootCategory);
                submissionData.append('description', formData.description);
                submissionData.append('wholesalePrice', formData.wholesalePrice);
                submissionData.append('retailPrice', formData.price);
                submissionData.append('costPrice', formData.costPrice);
                submissionData.append('stock', formData.stockCount);
                submissionData.append('lowStockAlert', formData.lowStockThreshold);
                submissionData.append('compatibility', formData.compatibility);
                submissionData.append('warranty', formData.badge);

                // Append images
                productImages.forEach((img) => {
                    if (img.file) {
                        submissionData.append('images', img.file);
                    } else {
                        // For existing images, we send the URL
                        submissionData.append('existingImages', img.url.replace(API_URL, ''));
                    }
                });

                const res = await fetch(`${API_URL}/api/admin/products${productId ? `/${productId}` : ''}`, {
                    method: productId ? 'PUT' : 'POST',
                    headers: { Authorization: `Bearer ${token}` }, // No Content-Type header
                    body: submissionData,
                });
                if (!res.ok) {
                    if (res.status === 401) {
                        useAuthStore.getState().logout();
                        router.push('/login');
                    }
                    const errData = await res.json().catch(() => ({}));
                    throw new Error(errData.message || 'Save failed');
                }
                toast.success(productId ? 'Engine State Updated' : 'Product Broadcasted');
                onSuccess();
            } catch (err: any) {
                console.error('Critical Protocol Error:', err);
                toast.error(err.message || 'Critical Protocol Error');
            } finally {
                setIsSaving(false);
            }
        });
    };

    if (isLoading) return <div className="p-20 text-center font-black text-slate-400">SYNCING ENGINE...</div>;

    const inputClass = 'w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-[#0B4182] transition-colors font-medium text-sm';

    return (
        <div className="relative">
            {(isSaving || isPending) && (
                <div className="fixed inset-0 z-[300] bg-white/60 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300">
                    <div className="w-12 h-12 border-4 border-slate-100 border-t-[#0B4182] rounded-full animate-spin mb-4" />
                    <p className="text-sm font-black text-slate-900 uppercase tracking-widest">Broadcasting Logic...</p>
                </div>
            )}

            <form onSubmit={handleSave} className="space-y-8 pb-32">
                <div className="flex items-center gap-4 bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <button type="button" onClick={onCancel} className="p-2 hover:bg-slate-100 rounded-full transition text-slate-400"><span className="material-symbols-outlined">close</span></button>
                    <div>
                        <h1 className="text-xl font-black text-slate-900 tracking-tight">{productId ? 'Live Engine Edit' : 'Advanced Product Creator'}</h1>
                        <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> ERP Channel Active</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                        <label className="block text-xs font-bold text-slate-400 uppercase">Product Identity</label>
                        <input name="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Title" className={inputClass} required />
                        <div className="grid grid-cols-2 gap-4">
                            <input name="sku" value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value })} placeholder="SKU" className={inputClass} />
                            <CreatableSelect label="Brand" options={brands.map(b => ({ value: String(b.id), label: b.name }))} value={formData.brandId} onChange={(v) => setFormData({ ...formData, brandId: v })} />
                        </div>
                        <div className="space-y-4 pt-2">
                            <CreatableSelect label="Primary Category" options={allCategories.filter(c => !c.parentId).map(c => ({ value: String(c.id), label: c.name }))} value={formData.rootCategory} onChange={(v) => setFormData({ ...formData, rootCategory: v, subCategory: '', targetModel: '' })} />
                            <CreatableSelect label="Sub-Category" options={allCategories.filter(c => String(c.parentId) === formData.rootCategory).map(c => ({ value: String(c.id), label: c.name }))} value={formData.subCategory} onChange={(v) => setFormData({ ...formData, subCategory: v })} disabled={!formData.rootCategory} />
                        </div>
                    </section>

                    <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                        <label className="block text-xs font-bold text-slate-400 uppercase">Economic Logistics</label>
                        <div className="grid grid-cols-3 gap-4">
                            <div><label className="text-[10px] font-bold text-slate-400">B2B Price</label><input type="number" step="0.01" value={formData.wholesalePrice} onChange={(e) => setFormData({ ...formData, wholesalePrice: e.target.value })} className={inputClass} required /></div>
                            <div><label className="text-[10px] font-bold text-slate-400">Retail</label><input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className={inputClass} /></div>
                            <div><label className="text-[10px] font-bold text-slate-400">Cost</label><input type="number" step="0.01" value={formData.costPrice} onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })} className={inputClass} /></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-2">
                            <div><label className="text-[10px] font-bold text-slate-400">Stock Count</label><input type="number" value={formData.stockCount} onChange={(e) => setFormData({ ...formData, stockCount: e.target.value })} className={inputClass} required /></div>
                            <div><label className="text-[10px] font-bold text-slate-400">Low Threshold</label><input type="number" value={formData.lowStockThreshold} onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })} className={inputClass} /></div>
                        </div>
                    </section>
                </div>

                <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <ImageUploader images={productImages} onImagesChange={setProductImages} />
                </section>

                <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-slate-200 p-4 z-[200] flex justify-center shadow-lg">
                    <div className="max-w-5xl w-full flex justify-end gap-3 px-4">
                        <button type="button" onClick={onCancel} className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-500 font-bold text-sm hover:bg-slate-50 transition">Cancel</button>
                        <button type="submit" disabled={isSaving} className="px-10 py-2.5 rounded-xl bg-[#0B4182] text-white font-black text-sm hover:bg-[#082f5e] transition shadow-xl shadow-blue-900/10 disabled:opacity-50">
                            {isSaving ? 'Broadcasting...' : (productId ? 'Commit Engine Update' : 'Publish to Storefront')}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
