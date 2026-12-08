import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { ENV } from './config/env.js';
import { apiLimiter } from './middlewares/rateLimiters.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { LOCAL_UPLOADS_ROOT } from './repositories/local/LocalStorageRepository.js';
import apiRoutes from './routes/index.js';
import { AppError } from './utils/AppError.js';

const app = express();

// ضروري خلف البروكسي العكسي في Render / Railway / Nginx على VPS
app.set('trust proxy', 1);

// 1. حماية الرؤوس الأمنية مع السماح بعرض الصور عبر Cross-Origin
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// 2. ضبط CORS للنطاقات المسموحة فقط
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ENV.CORS_ORIGINS_LIST.includes('*') || ENV.CORS_ORIGINS_LIST.includes(origin)) {
        return callback(null, true);
      }
      return callback(
        new AppError('غير مسموح بالوصول من هذا النطاق (CORS Policy).', {
          statusCode: 403,
          code: 'CORS_NOT_ALLOWED',
        })
      );
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Data-Provider'],
  })
);

if (ENV.NODE_ENV !== 'test') {
  app.use(morgan(ENV.IS_PROD ? 'combined' : 'dev'));
}

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// خدمة الصور المحلية عند استخدام STORAGE_PROVIDER=local (للـ VPS أو التشغيل المحلي)
if (ENV.STORAGE_PROVIDER === 'local') {
  app.use('/uploads', express.static(LOCAL_UPLOADS_ROOT, { maxAge: '7d' }));
}

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    dbProvider: ENV.DB_PROVIDER,
    storageProvider: ENV.STORAGE_PROVIDER,
    environment: ENV.NODE_ENV,
  });
});

// تفعيل الحد العام للطلبات على مسارات الـ API
app.use('/api', apiLimiter, apiRoutes);
app.use('/api/v1', apiLimiter, apiRoutes);

// معالجة المسارات غير الموجودة والأخطاء المركزية
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
