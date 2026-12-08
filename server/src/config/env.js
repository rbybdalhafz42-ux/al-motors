import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  APP_BASE_URL: z.string().default('http://localhost:5000'),
  CORS_ORIGINS: z.string().default('http://localhost:5173,http://localhost:4173'),

  DB_PROVIDER: z.enum(['firebase', 'memory']).default('memory'),
  STORAGE_PROVIDER: z.enum(['firebase', 'local']).default('local'),

  FIREBASE_SERVICE_ACCOUNT_JSON: z.string().optional().default(''),
  FIREBASE_PROJECT_ID: z.string().optional().default(''),
  FIREBASE_CLIENT_EMAIL: z.string().optional().default(''),
  FIREBASE_PRIVATE_KEY: z.string().optional().default(''),
  FIREBASE_STORAGE_BUCKET: z.string().optional().default(''),

  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET يجب أن يكون 16 حرفاً على الأقل لحماية الجلسات')
    .default('dev-local-alrashid-secret-key-2026'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  ADMIN_NAME: z.string().default('يوسف سمير الأشرم'),
  ADMIN_EMAIL: z.string().email().default('admin@alashram-cars.com'),
  ADMIN_PASSWORD: z.string().optional().default('Admin@2026'),
  ADMIN_PASSWORD_HASH: z.string().optional().default(''),

  MAX_IMAGE_SIZE_MB: z.coerce.number().positive().default(5),
  MAX_IMAGES_PER_CAR: z.coerce.number().int().positive().default(10),
  ALLOWED_IMAGE_TYPES: z.string().default('image/jpeg,image/png,image/webp'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('❌ خطأ في إعدادات متغيرات البيئة (.env):', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;

export const ENV = {
  ...raw,
  APP_BASE_URL: raw.APP_BASE_URL.replace(/\/+$/, ''),
  CORS_ORIGINS_LIST: raw.CORS_ORIGINS.split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  ALLOWED_IMAGE_TYPES_LIST: raw.ALLOWED_IMAGE_TYPES.split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  MAX_IMAGE_SIZE_BYTES: raw.MAX_IMAGE_SIZE_MB * 1024 * 1024,
  IS_PROD: raw.NODE_ENV === 'production',
};
