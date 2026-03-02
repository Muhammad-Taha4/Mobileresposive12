'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import ProductForm from '@/components/admin/ProductForm';

export default function NewProductPage() {
    const router = useRouter();

    return (
        <div className="max-h-[85vh] overflow-y-auto pr-1">
            <div className="max-w-5xl mx-auto pb-20 mt-4 md:mt-0">
                <ProductForm
                    onSuccess={() => router.push('/admin/products')}
                    onCancel={() => router.push('/admin/products')}
                />
            </div>
        </div>
    );
}
