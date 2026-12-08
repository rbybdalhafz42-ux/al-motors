import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { loginLimiter } from '../middlewares/rateLimiters.js';
import { validate } from '../middlewares/validate.js';
import { loginSchema } from '../validators/authValidators.js';

const router = Router();

router.post('/login', loginLimiter, validate({ body: loginSchema }), authController.login);
router.post('/logout', requireAdmin, authController.logout);
router.get('/me', requireAdmin, authController.me);

export default router;
