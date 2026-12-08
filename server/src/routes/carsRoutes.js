import { Router } from 'express';
import * as carsController from '../controllers/carsController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  carQuerySchema,
  createCarSchema,
  updateCarSchema,
  updateCarStatusSchema,
} from '../validators/carValidators.js';

const router = Router();

// مسارات عامة للقراءة والبحث
router.get('/', validate({ query: carQuerySchema }), carsController.listCars);
router.get('/stats', requireAdmin, carsController.getCarStats);
router.get('/:id', carsController.getCarById);

// مسارات الإدارة المحمية
router.post('/', requireAdmin, validate({ body: createCarSchema }), carsController.createCar);
router.put('/:id', requireAdmin, validate({ body: updateCarSchema }), carsController.updateCar);
router.patch(
  '/:id/status',
  requireAdmin,
  validate({ body: updateCarStatusSchema }),
  carsController.updateCarStatus
);
router.delete('/:id', requireAdmin, carsController.deleteCar);

export default router;
