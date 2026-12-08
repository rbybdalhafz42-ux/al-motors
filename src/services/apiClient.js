import { ENV } from '../config/env';

/**
 * خطأ موحد لطبقة الخدمات يترجم أخطاء Firebase والتحقق إلى رسائل عربية واضحة للمستخدم.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN_ERROR', fieldErrors = null, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
    this.details = details;
  }
}

const FIREBASE_ERROR_MAP = {
  // Firebase Authentication errors
  'auth/invalid-credential': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  'auth/wrong-password': 'كلمة المرور غير صحيحة. يرجى التأكد والمحاولة مرة أخرى.',
  'auth/user-not-found': 'لا يوجد حساب مسؤول مسجل بهذا البريد الإلكتروني.',
  'auth/invalid-email': 'صيغة البريد الإلكتروني غير صحيحة.',
  'auth/user-disabled': 'تم تعطيل هذا الحساب من قبل إدارة النظام.',
  'auth/too-many-requests': 'تم حظر المحاولات مؤقتاً بسبب تكرار الإدخال الخاطئ. يرجى الانتظار قليلاً ثم المحاولة.',
  'auth/network-request-failed': 'تعذر الوصول إلى خدمة المصادقة. يرجى التحقق من اتصالك بالإنترنت.',
  'auth/operation-not-allowed': 'تسجيل الدخول بالبريد وكلمة المرور غير مفعّل في إعدادات Firebase Authentication.',
  'auth/requires-recent-login': 'يرجى تسجيل الدخول مجدداً لتأكيد الجلسة.',
  'auth/invalid-api-key': 'مفتاح Firebase API غير صالح. يرجى مراجعة إعدادات المشروع.',

  // Firestore errors
  'permission-denied': 'لا تملك صلاحيات كافية لتنفيذ هذا الإجراء في قاعدة البيانات (Firestore Rules).',
  'not-found': 'العنصر المطلوب غير موجود أو تم حذفه.',
  'already-exists': 'هذا العنصر مسجل بالفعل.',
  'resource-exhausted': 'تم تجاوز الحصة المجانية المسموحة حالياً لقاعدة البيانات.',
  'unavailable': 'خدمة قاعدة البيانات غير متاحة مؤقتاً. يرجى المحاولة مرة أخرى بعد قليل.',
  'deadline-exceeded': 'استغرق تحميل البيانات وقتاً أطول من المعتاد. يرجى المحاولة مجدداً.',

  // Cloud storage errors
  'storage/unauthorized': 'غير مصرح برفع الصور إلى خدمة التخزين السحابي.',
  'storage/canceled': 'تم إلغاء عملية رفع الصور.',
  'storage/quota-exceeded': 'تم تجاوز مساحة التخزين المتاحة في خدمة التخزين السحابي.',
  'storage/invalid-format': 'صيغة الصورة غير مدعومة. الصيغ المسموحة: JPG، PNG، WEBP.',
  'storage/object-not-found': 'الصورة المطلوبة غير موجودة في التخزين.',
  'storage/retry-limit-exceeded': 'انقطع الاتصال أثناء رفع الصور. يرجى التحقق من الإنترنت والمحاولة مجدداً.',
  CLOUDINARY_UPLOAD_ERROR: 'تعذر رفع الصورة إلى خدمة التخزين السحابي. يرجى المحاولة مرة أخرى.',

  // Custom validation/upload codes
  LIMIT_FILE_SIZE: `حجم الصورة يتجاوز الحد المسموح (${ENV.MAX_IMAGE_SIZE_MB} ميجابايت). يرجى اختيار صورة أصغر.`,
  LIMIT_FILE_COUNT: `عدد الصور يتجاوز الحد الأقصى المسموح (${ENV.MAX_IMAGES_PER_CAR} صور لكل سيارة).`,
  INVALID_FILE_TYPE: 'صيغة الصورة غير مدعومة. الصيغ المسموحة: JPG، PNG، WEBP.',
  AUTH_INVALID_CREDENTIALS: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  UNAUTHORIZED: 'غير مصرح لك بتنفيذ هذا الإجراء. يرجى تسجيل الدخول أولاً.',
  NOT_FOUND: 'العنصر المطلوب غير موجود أو تم حذفه.',
  VALIDATION_ERROR: 'يرجى مراجعة الحقول المدخلة والتأكد من صحتها.',
};

/**
 * تحويل أخطاء Firebase SDK إلى ApiError برسالة عربية مفهومة للمستخدم.
 */
export function parseFirebaseError(err, fallbackMessage = 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.') {
  if (err instanceof ApiError) return err;

  const code = String(err?.code || '').trim();
  if (code && FIREBASE_ERROR_MAP[code]) {
    const status = code.startsWith('auth/') || code === 'permission-denied' || code === 'storage/unauthorized'
      ? 401
      : code === 'not-found' || code === 'storage/object-not-found'
        ? 404
        : 400;
    return new ApiError(FIREBASE_ERROR_MAP[code], {
      status,
      code,
      details: err,
    });
  }

  return new ApiError(fallbackMessage, {
    status: 500,
    code: code || 'FIREBASE_ERROR',
    details: err,
  });
}
