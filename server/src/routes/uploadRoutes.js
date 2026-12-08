import { Router } from 'express';
import * as uploadController from '../controllers/uploadController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { uploadLimiter } from '../middlewares/rateLimiters.js';
import { uploadCarImagesMiddleware } from '../middlewares/upload.js';

const router = Router();

router.post(
  '/cars',
  requireAdmin,
  uploadLimiter,
  uploadCarImagesMiddleware,
  uploadController.uploadCars
);

export default router;
