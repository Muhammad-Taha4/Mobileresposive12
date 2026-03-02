import { prisma } from '../src/config/prisma';

async function main() {
    try {
        const body = {
            name: "vape",
            sku: "vpo", // Let's check if this is unique
            wholesalePrice: "33",
            retailPrice: "23",
            costPrice: "390",
            stock: "25",
            lowStockAlert: "10",
            categoryId: "errrr", // This will be NaN
            brandId: "ee", // This will be NaN
            compatibility: "vpo",
            warranty: "ee",
            isActive: 'true'
        };

        const slug = body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

        const product = await prisma.product.create({
            data: {
                name: body.name,
                slug,
                description: '',
                sku: body.sku,
                retailPrice: (body.retailPrice && !isNaN(parseFloat(body.retailPrice))) ? parseFloat(body.retailPrice) : null,
                wholesalePrice: (body.wholesalePrice && !isNaN(parseFloat(body.wholesalePrice))) ? parseFloat(body.wholesalePrice) : 0,
                costPrice: (body.costPrice && !isNaN(parseFloat(body.costPrice))) ? parseFloat(body.costPrice) : null,
                stock: (body.stock && !isNaN(parseInt(body.stock))) ? parseInt(body.stock) : 0,
                lowStockAlert: (body.lowStockAlert && !isNaN(parseInt(body.lowStockAlert))) ? parseInt(body.lowStockAlert) : 5,
                categoryId: (body.categoryId && !isNaN(parseInt(body.categoryId))) ? parseInt(body.categoryId) : undefined,
                brandId: (body.brandId && !isNaN(parseInt(body.brandId))) ? parseInt(body.brandId) : null,
                images: "[]",
                compatibility: body.compatibility || '',
                warranty: body.warranty || '',
                isActive: body.isActive !== undefined ? body.isActive === 'true' : true,
            }
        });
        console.log('SUCCESS:', product.id);
    } catch (error: any) {
        console.error('ERROR:', error.message);
        if (error.code) console.error('ERROR CODE:', error.code);
        if (error.meta) console.error('ERROR META:', error.meta);
    } finally {
        await prisma.$disconnect();
    }
}

main();
