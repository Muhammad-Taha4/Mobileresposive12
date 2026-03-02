import { Request, Response } from 'express';
import { prisma } from '../config/prisma';

/**
 * GET /api/admin/taxonomy/brands (Admin only)
 */
export const getBrands = async (_req: Request, res: Response): Promise<void> => {
    try {
        const brands = await prisma.brand.findMany({
            orderBy: { sortOrder: 'asc' }
        });
        res.json(brands);
    } catch (error) {
        console.error('GetBrands error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/**
 * POST /api/admin/taxonomy/brands (Admin only)
 */
export const createBrand = async (req: Request, res: Response): Promise<void> => {
    try {
        const body = req.body;
        let logo = body.logo;
        if ((req as any).file) {
            logo = `/uploads/banners/${(req as any).file.filename}`;
        }

        const brand = await prisma.brand.create({
            data: {
                name: body.name,
                slug: body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                logo,
                description: body.description,
                isActive: body.isActive !== undefined ? String(body.isActive) === 'true' : true,
                sortOrder: parseInt(body.sortOrder) || 0
            }
        });
        res.status(201).json({ message: 'Brand created', brand });
    } catch (error) {
        console.error('CreateBrand error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/**
 * PUT /api/admin/taxonomy/brands/:id (Admin only)
 */
export const updateBrand = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = parseInt(req.params.id as string);
        const body = req.body;

        let logo = body.logo;
        if ((req as any).file) {
            logo = `/uploads/banners/${(req as any).file.filename}`;
        }

        const brand = await prisma.brand.update({
            where: { id },
            data: {
                name: body.name,
                slug: body.slug,
                logo,
                description: body.description,
                isActive: body.isActive !== undefined ? String(body.isActive) === 'true' : undefined,
                sortOrder: body.sortOrder !== undefined ? parseInt(body.sortOrder) : undefined
            }
        });
        res.json({ message: 'Brand updated', brand });
    } catch (error) {
        console.error('UpdateBrand error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/**
 * DELETE /api/admin/taxonomy/brands/:id (Admin only)
 */
export const deleteBrand = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = parseInt(req.params.id as string);
        await prisma.brand.delete({ where: { id } });
        res.json({ message: 'Brand deleted' });
    } catch (error) {
        console.error('DeleteBrand error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/**
 * GET /api/admin/taxonomy/categories (Admin only)
 */
export const getAllCategories = async (_req: Request, res: Response): Promise<void> => {
    try {
        const categories = await prisma.category.findMany({
            include: { _count: { select: { products: true } } },
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        });
        res.json(categories);
    } catch (error) {
        console.error('GetAllCategories error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/**
 * POST /api/admin/taxonomy/categories (Admin only)
 */
export const createCategory = async (req: Request, res: Response): Promise<void> => {
    try {
        const body = req.body;
        let image = body.image;
        if ((req as any).file) {
            image = `/uploads/banners/${(req as any).file.filename}`;
        }

        const category = await prisma.category.create({
            data: {
                name: body.name,
                slug: body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                description: body.description,
                image,
                icon: body.icon,
                parentId: body.parentId ? parseInt(body.parentId) : null,
                brandId: body.brandId ? parseInt(body.brandId) : null,
                isActive: body.isActive !== undefined ? String(body.isActive) === 'true' : true,
                sortOrder: parseInt(body.sortOrder) || 0
            }
        });
        res.status(201).json({ message: 'Category created', category });
    } catch (error) {
        console.error('CreateCategory error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/**
 * PUT /api/admin/taxonomy/categories/:id (Admin only)
 */
export const updateCategory = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = parseInt(req.params.id as string);
        const body = req.body;

        let image = body.image;
        if ((req as any).file) {
            image = `/uploads/banners/${(req as any).file.filename}`;
        }

        const category = await prisma.category.update({
            where: { id },
            data: {
                name: body.name,
                slug: body.slug,
                description: body.description,
                image,
                icon: body.icon,
                parentId: body.parentId !== undefined ? (body.parentId ? parseInt(body.parentId) : null) : undefined,
                brandId: body.brandId !== undefined ? (body.brandId ? parseInt(body.brandId) : null) : undefined,
                isActive: body.isActive !== undefined ? String(body.isActive) === 'true' : undefined,
                sortOrder: body.sortOrder !== undefined ? parseInt(body.sortOrder) : undefined
            }
        });
        res.json({ message: 'Category updated', category });
    } catch (error) {
        console.error('UpdateCategory error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/**
 * DELETE /api/admin/taxonomy/categories/:id (Admin only)
 */
export const deleteCategory = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = parseInt(req.params.id as string);
        await prisma.category.delete({ where: { id } });
        res.json({ message: 'Category deleted' });
    } catch (error) {
        console.error('DeleteCategory error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/**
 * GET /api/admin/taxonomy/models (Admin only)
 */
export const getModels = async (req: Request, res: Response): Promise<void> => {
    try {
        const { brandId } = req.query;
        const where: any = { isActive: true };

        if (brandId) {
            where.brandId = parseInt(brandId as string);
        }

        const models = await prisma.model.findMany({
            where,
            orderBy: { sortOrder: 'asc' }
        });
        res.json(models);
    } catch (error) {
        console.error('GetModels error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
