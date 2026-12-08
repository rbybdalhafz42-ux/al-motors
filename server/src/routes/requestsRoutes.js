import { Router } from 'express';
import * as requestsController from '../controllers/requestsController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { requestLimiter } from '../middlewares/rateLimiters.js';
import { validate } from '../middlewares/validate.js';
import { createRequestSchema, updateRequestStatusSchema } from '../validators/requestValidators.js';

const router = Router();

router.post(
  '/',
  requestLimiter,
  validate({ body: createRequestSchema }),
  requestsController.createRequest
);
router.get('/', requireAdmin, requestsController.listRequests);
router.patch(
  '/:id',
  requireAdmin,
  validate({ body: updateRequestStatusSchema }),
  requestsController.updateRequestStatus
);

export default router;
