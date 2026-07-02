import { Router } from 'express';
import healthRoutes from './health.routes.js';
import messageRoutes from './message.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/messages', messageRoutes);

export default router;

