import { Router } from 'express';
import { validateAsk } from '../validators/ai.validator.js';
import { generate } from '../controllers/generate.controller.js';


const router = Router();
router.post('/', validateAsk, generate);

export default router;