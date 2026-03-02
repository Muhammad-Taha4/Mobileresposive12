import { Router } from 'express';
import { chatWithSarah } from '../controllers/ai.controller';

const router = Router();

router.post('/chat', chatWithSarah);

export default router;
