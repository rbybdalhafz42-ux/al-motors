import { z } from 'zod';
import { ENV } from '../config/env.js';

const MAX_YEAR = new Date().getFullYear() + 2;

const carBodyBase = {
  name: z
    .string({ required_error: 'اسم السيارة مطلوب.' })
    .trim()
    .min(2, 'اسم السيارة يجب أن يكون حرفين على الأقل.')
    .max(120, 'اسم السيارة طويل جداً.'),
  brand: z
    .string({ required_error: 'الماركة مطلوبة.' })
    .trim()
    .min(1, 'الماركة مطلوبة.')
    .max(60),
  model: z
    .string({ required_error: 'الموديل مطلوب.' })
    .trim()
    .min(1, 'الموديل مطلوب.')
    .max(60),
  year: z.coerce
    .number({ invalid_type_error: 'سنة الصنع يجب أن تكون رقماً.' })
    .int('سنة الصنع يجب أن تكون عدداً صحيحاً.')
    .min(1980, 'سنة الصنع لا يمكن أن تقل عن 1980.')
    .max(MAX_YEAR, `سنة الصنع لا يمكن أن تتجاوز ${MAX_YEAR}.`),
  price: z.coerce
    .number({ invalid_type_error: 'السعر يجب أن يكون رقماً.' })
    .positive('السعر يجب أن يكون أكبر من صفر.')
    .max(200000000, 'قيمة السعر غير منطقية.'),
  mileage: z.coerce
    .number({ invalid_type_error: 'الكيلومترات يجب أن تكون رقماً.' })
    .min(0, 'الكيلومترات لا يمكن أن تكون بالسالب.')
    .max(2000000, 'عدد الكيلومترات غير منطقي.'),
  engineCapacity: z.string().trim().max(80).optional().default('غير محدد'),
  transmission: z.enum(['أوتوماتيك', 'مانيوال'], {
    errorMap: () => ({ message: 'ناقل الحركة يجب أن يكون أوتوماتيك أو مانيوال.' }),
  }),
  fuelType: z
    .enum(['بنزين', 'هايبرد', 'كهرباء', 'ديزل'], {
      errorMap: () => ({ message: 'نوع الوقود غير صالح.' }),
    })
    .optional()
    .default('بنزين'),
  color: z.string().trim().max(150).optional().default('غير محدد'),
  availableColors: z.array(z.string().trim().min(1).max(50)).max(20).optional().default([]),
  condition: z.enum(['جديد', 'مستعمل'], {
    errorMap: () => ({ message: 'حالة السيارة يجب أن تكون جديد أو مستعمل.' }),
  }),
  availability: z
    .enum(['available', 'reserved', 'sold'], {
      errorMap: () => ({ message: 'حالة التوفر يجب أن تكون available أو reserved أو sold.' }),
    })
    .optional()
    .default('available'),
  description: z.string().trim().max(3000).optional().default(''),
  features: z.array(z.string().trim().min(1).max(80)).max(30).optional().default([]),
  images: z
    .array(z.string().trim().min(1, 'رابط الصورة غير صالح.'))
    .min(1, 'يرجى إضافة صورة واحدة على الأقل للسيارة.')
    .max(ENV.MAX_IMAGES_PER_CAR, `الحد الأقصى للصور هو ${ENV.MAX_IMAGES_PER_CAR} صور.`),
};

export const createCarSchema = z.object(carBodyBase);
export const updateCarSchema = z.object(carBodyBase);

export const updateCarStatusSchema = z.object({
  availability: z.enum(['available', 'reserved', 'sold'], {
    errorMap: () => ({ message: 'الحالة المسموحة هي: available أو reserved أو sold.' }),
  }),
});

export const carQuerySchema = z.object({
  search: z.string().trim().max(100).optional().default(''),
  status: z.string().trim().max(30).optional().default('all'),
  brand: z.string().trim().max(60).optional().default('all'),
  priceRange: z.enum(['all', 'under_2m', '2m_to_4m', 'over_4m']).optional().default('all'),
  minPrice: z.union([z.coerce.number().min(0), z.literal('')]).optional(),
  maxPrice: z.union([z.coerce.number().min(0), z.literal('')]).optional(),
  year: z.string().trim().max(10).optional().default('all'),
  transmission: z.enum(['all', 'أوتوماتيك', 'مانيوال']).optional().default('all'),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'year_desc']).optional().default('newest'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
});
