import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'البريد الإلكتروني مطلوب.' })
    .trim()
    .email('يرجى إدخال بريد إلكتروني صحيح.'),
  password: z
    .string({ required_error: 'كلمة المرور مطلوبة.' })
    .min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.'),
});
