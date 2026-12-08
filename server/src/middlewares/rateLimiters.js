import rateLimit from 'express-rate-limit';
import { ENV } from '../config/env.js';

const createLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => ENV.NODE_ENV === 'test',
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        code: 'RATE_LIMIT_EXCEEDED',
        message,
      });
    },
  });

export const apiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'تم إرسال عدد كبير من الطلبات. يرجى الانتظار بضع دقائق والمحاولة مجدداً.',
});

export const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'تم تجاوز الحد المسموح لمحاولات تسجيل الدخول. يرجى المحاولة بعد 15 دقيقة.',
});

export const uploadLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: 'تم تجاوز الحد المسموح لرفع الصور حالياً. يرجى الانتظار قليلاً.',
});

export const requestLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'تم إرسال عدة طلبات خلال وقت قصير. يرجى الانتظار قليلاً قبل إرسال طلب جديد.',
});
