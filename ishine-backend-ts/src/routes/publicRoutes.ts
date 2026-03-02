import { Router } from 'express';
import { getSettings, getBanners } from '../controllers/cms.controller';
import { getAllCategories, getBrands } from '../controllers/taxonomy.controller';

const router = Router();

// Publicly accessible settings and CMS data
router.get('/settings', getSettings);
router.get('/banners', getBanners);
router.get('/categories', getAllCategories);
router.get('/brands', getBrands);

export default router;
