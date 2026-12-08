import { z } from 'zod';

export const createRequestSchema = z.object({
  customerName: z
    .string({ required_error: 'يرجى إدخال الاسم.' })
    .trim()
    .min(2, 'الاسم يجب أن يكون حرفين على الأقل.')
    .max(100),
  phone: z
    .string({ required_error: 'رقم الهاتف مطلوب.' })
    .trim()
    .min(9, 'يرجى إدخال رقم هاتف صحيح للتواصل.')
    .max(25, 'رقم الهاتف طويل جداً.')
    .regex(/^[+\d\s()-]+$/, 'رقم الهاتف يجب أن يحتوي على أرقام صالحة فقط.'),
  requestedCar: z
    .string({ required_error: 'يرجى تحديد السيارة المطلوبة.' })
    .trim()
    .min(3, 'يرجى كتابة اسم السيارة والموديل المطلوب.')
    .max(160),
  budget: z
    .string({ required_error: 'يرجى تحديد الميزانية التقريبية.' })
    .trim()
    .min(2, 'يرجى كتابة الميزانية التقريبية.')
    .max(80),
  notes: z.string().trim().max(1000).optional().default(''),
});

export const updateRequestStatusSchema = z.object({
  status: z.enum(['جديد', 'قيد المتابعة', 'تم التنفيذ'], {
    errorMap: () => ({ message: 'حالة الطلب غير صالحة.' }),
  }),
});
