import multer from 'multer';
import { ZodError } from 'zod';
import { ENV } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

function formatZodError(err) {
  const fieldErrors = {};
  err.issues.forEach((issue) => {
    const key = issue.path.join('.') || 'general';
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  });
  const firstMessage = err.issues[0]?.message || 'يرجى مراجعة البيانات المدخلة.';
  return {
    statusCode: 400,
    code: 'VALIDATION_ERROR',
    message: firstMessage,
    fieldErrors,
  };
}

function formatMulterError(err) {
  switch (err.code) {
    case 'LIMIT_FILE_SIZE':
      return {
        statusCode: 413,
        code: 'LIMIT_FILE_SIZE',
        message: `حجم الصورة يتجاوز الحد الأقصى المسموح (${ENV.MAX_IMAGE_SIZE_MB} ميجابايت).`,
      };
    case 'LIMIT_FILE_COUNT':
    case 'LIMIT_UNEXPECTED_FILE':
      return {
        statusCode: 400,
        code: err.code,
        message: `عدد الصور يتجاوز الحد الأقصى المسموح (${ENV.MAX_IMAGES_PER_CAR} صور) أو اسم الحقل غير صحيح.`,
      };
    default:
      return {
        statusCode: 400,
        code: 'UPLOAD_ERROR',
        message: 'حدث خطأ أثناء معالجة الملفات المرفوعة.',
      };
  }
}

export function notFoundHandler(req, _res, next) {
  next(
    new AppError(`المسار غير موجود: ${req.method} ${req.originalUrl}`, {
      statusCode: 404,
      code: 'ROUTE_NOT_FOUND',
    })
  );
}

/**
 * معالج الأخطاء المركزي (Centralized Error Handler).
 */
export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'حدث خطأ داخلي في الخادم.';
  let fieldErrors = err.fieldErrors || null;

  if (err instanceof ZodError) {
    const formatted = formatZodError(err);
    statusCode = formatted.statusCode;
    code = formatted.code;
    message = formatted.message;
    fieldErrors = formatted.fieldErrors;
  } else if (err instanceof multer.MulterError) {
    const formatted = formatMulterError(err);
    statusCode = formatted.statusCode;
    code = formatted.code;
    message = formatted.message;
  } else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'تنسيق بيانات الطلب (JSON) غير صحيح.';
  } else if (typeof err.code === 'string' && err.code.startsWith('auth/')) {
    statusCode = 401;
    code = 'FIREBASE_AUTH_ERROR';
    message = 'تعذر التحقق من صلاحية الدخول عبر Firebase.';
  } else if (err.code === 'permission-denied' || err.code === 7) {
    statusCode = 403;
    code = 'FIREBASE_PERMISSION_DENIED';
    message = 'صلاحيات قاعدة البيانات غير كافية لتنفيذ هذا الإجراء.';
  } else if (!err.isOperational && ENV.IS_PROD) {
    statusCode = 500;
    code = 'INTERNAL_ERROR';
    message = 'حدث خطأ داخلي في الخادم. يرجى المحاولة مرة أخرى لاحقاً.';
  }

  if (!ENV.IS_PROD && statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  const payload = {
    success: false,
    code,
    message,
  };

  if (fieldErrors) {
    payload.errors = fieldErrors;
  }

  if (!ENV.IS_PROD && err.stack && statusCode >= 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}
