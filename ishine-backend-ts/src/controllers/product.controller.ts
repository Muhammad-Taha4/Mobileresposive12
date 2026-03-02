import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// ─── MULTER FILE UPLOAD SETUP ──────────────────────────
const uploadDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        cb(null, `product-${uniqueSuffix}${path.extname(file.originalname)}`);
    },
});

export const productImagesUpload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (_req, file, cb) => {
        const allowed = /jpeg|jpg|png|gif|webp/;
        const ok = allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype);
        if (ok) cb(null, true);
        else cb(new Error('Only image files are allowed'));
    },
});

export const uploadProductImages = async (req: Request, res: Response): Promise<void> => {
    try {
        const files = req.files as Express.Multer.File[];
        if (!files || files.length === 0) {
            res.status(400).json({ message: 'No images uploaded' });
            return;
        }

        const imageUrls = files.map(file => `/uploads/${file.filename}`);
        res.json({ message: 'Images uploaded successfully', images: imageUrls });
    } catch (error) {
        console.error('UploadProductImages ERROR:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// ─── PRODUCT CRUD ─────────────────────────────────────

export const getProducts = async (req: Request, res: Response): Promise<void> => {
    try {
        const { page = 1, limit = 50, search, isActive, categoryId, brandId } = req.query;
        const searchStr = Array.isArray(search) ? String(search[0]) : search ? String(search) : undefined;
        const pageNum = Number(Array.isArray(page) ? page[0] : page);
        const limitNum = Number(Array.isArray(limit) ? limit[0] : limit);
        const skip = (pageNum - 1) * limitNum;
        const take = limitNum;

        const where: any = {};
        if (searchStr) {
            where.OR = [
                { name: { contains: searchStr } },
                { sku: { contains: searchStr } },
                { description: { contains: searchStr } },
            ];
        }
        if (isActive !== undefined) {
            const activeVal = Array.isArray(isActive) ? isActive[0] : isActive;
            where.isActive = activeVal === 'true';
        }
        if (categoryId) where.categoryId = Number(Array.isArray(categoryId) ? categoryId[0] : categoryId);
        if (brandId) where.brandId = Number(Array.isArray(brandId) ? brandId[0] : brandId);

        const [products, total] = await Promise.all([
            prisma.product.findMany({
                where,
                skip,
                take,
                orderBy: { createdAt: 'desc' },
                include: { category: true, brand: true }
            }),
            prisma.product.count({ where })
        ]);

        res.json({ products, total, page: pageNum, totalPages: Math.ceil(total / take) });
    } catch (error) {
        console.error('GetProducts ERROR:', error);
        res.status(500).json({ products: [], total: 0, message: 'Internal server error' });
    }
};

export const getProductById = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id: rawId } = req.params;
        const id = parseInt(Array.isArray(rawId) ? rawId[0] : rawId);
        if (isNaN(id)) {
            res.status(400).json({ message: 'Invalid product ID' });
            return;
        }
        const product = await prisma.product.findUnique({
            where: { id },
            include: { category: true, brand: true, reviews: { include: { user: { select: { name: true } } } } }
        });
        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }
        res.json(product);
    } catch (error) {
        console.error('GetProductById ERROR:', error);
        res.status(500).json({ message: 'Internal server error', error: true });
    }
};

export const createProduct = async (req: Request, res: Response): Promise<void> => {
    try {
        console.log('CREATE PRODUCT BODY:', req.body);
        console.log('CREATE PRODUCT FILES:', req.files);
        const body = req.body;
        const files = req.files as Express.Multer.File[];

        // Handle images: combination of newly uploaded and existing (renamed/stayed)
        let images: string[] = [];
        if (files && files.length > 0) {
            images = [...images, ...files.map(file => `/uploads/${file.filename}`)];
        }

        const existing = body.existingImages;
        if (existing) {
            const existingArr = Array.isArray(existing) ? existing : [existing];
            images = [...images, ...existingArr];
        }

        // Generate slug if not provided
        const slug = body.slug || body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

        const product = await prisma.product.create({
            data: {
                name: body.name,
                slug,
                description: body.description || '',
                sku: body.sku || '',
                retailPrice: (body.retailPrice && !isNaN(parseFloat(body.retailPrice))) ? parseFloat(body.retailPrice) : null,
                wholesalePrice: (body.wholesalePrice && !isNaN(parseFloat(body.wholesalePrice))) ? parseFloat(body.wholesalePrice) : 0,
                costPrice: (body.costPrice && !isNaN(parseFloat(body.costPrice))) ? parseFloat(body.costPrice) : null,
                stock: (body.stock && !isNaN(parseInt(body.stock))) ? parseInt(body.stock) : 0,
                lowStockAlert: (body.lowStockAlert && !isNaN(parseInt(body.lowStockAlert))) ? parseInt(body.lowStockAlert) : 5,
                categoryId: (body.categoryId && !isNaN(parseInt(body.categoryId))) ? parseInt(body.categoryId) : undefined,
                brandId: (body.brandId && !isNaN(parseInt(body.brandId))) ? parseInt(body.brandId) : null,
                images: JSON.stringify(images),
                compatibility: body.compatibility || '',
                warranty: body.warranty || '',
                isActive: body.isActive !== undefined ? body.isActive === 'true' : true,
            }
        });
        res.status(201).json({ message: 'Product created', product });
    } catch (error: any) {
        console.error('CreateProduct ERROR:', error);
        if (error.code === 'P2002') {
            res.status(400).json({ message: 'Product SKU or Slug already exists.' });
            return;
        }
        res.status(500).json({ message: 'Internal server error', error: true });
    }
};

export const updateProduct = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id: rawId } = req.params;
        const id = parseInt(Array.isArray(rawId) ? rawId[0] : rawId);
        if (isNaN(id)) {
            res.status(400).json({ message: 'Invalid product ID' });
            return;
        }
        const body = req.body;
        const files = req.files as Express.Multer.File[];

        // Handle images
        let images: string[] = [];
        if (files && files.length > 0) {
            images = [...images, ...files.map(file => `/uploads/${file.filename}`)];
        }

        const existing = body.existingImages;
        if (existing) {
            const existingArr = Array.isArray(existing) ? existing : [existing];
            images = [...images, ...existingArr];
        }

        const product = await prisma.product.update({
            where: { id },
            data: {
                name: body.name,
                slug: body.slug,
                description: body.description,
                sku: body.sku,
                retailPrice: (body.retailPrice && !isNaN(parseFloat(body.retailPrice))) ? parseFloat(body.retailPrice) : undefined,
                wholesalePrice: (body.wholesalePrice && !isNaN(parseFloat(body.wholesalePrice))) ? parseFloat(body.wholesalePrice) : undefined,
                costPrice: (body.costPrice && !isNaN(parseFloat(body.costPrice))) ? parseFloat(body.costPrice) : undefined,
                stock: (body.stock !== undefined && !isNaN(parseInt(body.stock))) ? parseInt(body.stock) : undefined,
                lowStockAlert: (body.lowStockAlert !== undefined && !isNaN(parseInt(body.lowStockAlert))) ? parseInt(body.lowStockAlert) : undefined,
                categoryId: (body.categoryId && !isNaN(parseInt(body.categoryId))) ? parseInt(body.categoryId) : undefined,
                brandId: (body.brandId && !isNaN(parseInt(body.brandId))) ? parseInt(body.brandId) : undefined,
                images: images.length > 0 ? JSON.stringify(images) : undefined,
                compatibility: body.compatibility,
                warranty: body.warranty,
                isActive: body.isActive !== undefined ? body.isActive === 'true' : undefined,
            }
        });
        res.json({ message: 'Product updated', product });
    } catch (error: any) {
        console.error('UpdateProduct ERROR:', error);
        if (error.code === 'P2002') {
            res.status(400).json({ message: 'Product SKU or Slug already exists.' });
            return;
        }
        res.status(500).json({ message: 'Internal server error', error: true });
    }
};

export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id: rawId } = req.params;
        const id = parseInt(Array.isArray(rawId) ? rawId[0] : rawId);
        if (isNaN(id)) {
            res.status(400).json({ message: 'Invalid product ID' });
            return;
        }
        await prisma.product.delete({ where: { id } });
        res.json({ message: 'Product deleted' });
    } catch (error) {
        console.error('DeleteProduct ERROR:', error);
        res.status(500).json({ message: 'Internal server error', error: true });
    }
};

export const getProductBySlug = async (req: Request, res: Response): Promise<void> => {
    try {
        const { slug: rawSlug } = req.params;
        const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug;
        const product = await prisma.product.findUnique({
            where: { slug },
            include: { category: true, brand: true, reviews: { include: { user: { select: { name: true } } } } }
        });
        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }
        res.json(product);
    } catch (error) {
        console.error('GetProductBySlug ERROR:', error);
        res.status(500).json({ message: 'Internal server error', error: true });
    }
};

export const getFeaturedProducts = async (req: Request, res: Response): Promise<void> => {
    try {
        const products = await prisma.product.findMany({
            where: { isFeatured: true, isActive: true },
            take: 12,
            include: { category: true, brand: true }
        });
        res.json(products);
    } catch (error) {
        console.error('GetFeaturedProducts ERROR:', error);
        res.status(500).json([]); // Return empty array on error for featured
    }
};

export const addProductReview = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id: rawId } = req.params;
        const productId = parseInt(Array.isArray(rawId) ? rawId[0] : rawId);
        if (isNaN(productId)) {
            res.status(400).json({ message: 'Invalid product ID' });
            return;
        }
        const { rating, comment } = req.body;
        const userId = (req as any).user.id; // From auth middleware

        const review = await prisma.review.create({
            data: {
                rating: parseInt(rating),
                comment,
                productId,
                userId
            }
        });
        res.status(201).json({ message: 'Review added', review });
    } catch (error) {
        console.error('AddProductReview ERROR:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
