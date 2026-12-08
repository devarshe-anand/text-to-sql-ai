import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { querySchema } from '../validators/query.validator.js';
import { createQuery } from '../controllers/query.controller.js';

const router = Router();

router.post('/', validate(querySchema), createQuery);

export default router;