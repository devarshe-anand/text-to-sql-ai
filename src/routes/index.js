import { Router } from "express";
import healthRoutes from "./health.route.js";
import queryRoutes from './query.routes.js';


const router = Router();

router.use('/health', healthRoutes);
router.use('/api/query', queryRoutes);


export default router;