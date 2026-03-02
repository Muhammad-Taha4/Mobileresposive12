import { Router } from 'express';
import {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductBySlug,
    getFeaturedProducts,
    addProductReview
} from '../controllers/product.controller';
import { authenticate, isAdmin } from '../middlewares/auth';

import { productImagesUpload } from '../controllers/product.controller';

const router = Router();

// Public
router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/slug/:slug', getProductBySlug);
router.get('/:id', getProductById);

// Protected
router.post('/:id/reviews', authenticate, addProductReview);

// Admin only
router.post('/', authenticate, isAdmin, productImagesUpload.array('images', 8), createProduct);
router.put('/:id', authenticate, isAdmin, productImagesUpload.array('images', 8), updateProduct);
router.delete('/:id', authenticate, isAdmin, deleteProduct);

export default router;
