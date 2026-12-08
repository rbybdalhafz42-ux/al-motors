import { Router } from 'express';
import authRoutes from './authRoutes.js';
import carsRoutes from './carsRoutes.js';
import requestsRoutes from './requestsRoutes.js';
import uploadRoutes from './uploadRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/cars', carsRoutes);
router.use('/upload', uploadRoutes);
router.use('/requests', requestsRoutes);
router.use('/special-requests', requestsRoutes); // Alias متوافق مع الواجهة الأمامية

export default router;
