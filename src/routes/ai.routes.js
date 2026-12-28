import { Router } from 'express';
import { validateAsk } from '../validators/ai.validator.js';
import { askAi } from '../controllers/ai.controller.js';

const router = Router();
router.post('/ask', validateAsk, askAi);

export default router;