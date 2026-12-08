import { ENV } from '../config/env';

const TOKEN_STORAGE_KEY = 'alrashid_admin_token';

/**
 * خطأ موحد لطبقة الخدمات يترجم أخطاء السيرفر والشبكة إلى رسائل عربية واضحة للمستخدم.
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

const BACKEND_ERROR_MAP = {
  LIMIT_FILE_SIZE: `حجم الصورة يتجاوز الحد المسموح (${ENV.MAX_IMAGE_SIZE_MB} ميجابايت). يرجى اختيار صورة أصغر.`,
  LIMIT_FILE_COUNT: `عدد الصور يتجاوز الحد الأقصى المسموح (${ENV.MAX_IMAGES_PER_CAR} صور لكل سيارة).`,
  LIMIT_UNEXPECTED_FILE: 'حقل رفع الصور غير متطابق مع إعدادات السيرفر.',
  INVALID_FILE_TYPE: 'صيغة الصورة غير مدعومة. الصيغ المسموحة: JPG، PNG، WEBP.',
  AUTH_INVALID_CREDENTIALS: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  AUTH_TOKEN_EXPIRED: 'انتهت صلاحية جلسة المسؤول. يرجى تسجيل الدخول مرة أخرى.',
  UNAUTHORIZED: 'غير مصرح لك بتنفيذ هذا الإجراء. يرجى تسجيل الدخول أولاً.',
  FORBIDDEN: 'لا تملك الصلاحيات الكافية لتنفيذ هذا الإجراء.',
  NOT_FOUND: 'العنصر المطلوب غير موجود أو تم حذفه.',
  VALIDATION_ERROR: 'يرجى مراجعة الحقول المدخلة والتأكد من صحتها.',
};

/**
 * استخراج رسالة واضحة للمستخدم من استجابة الباك إند (Node/Express/Firebase/VPS)
 */
export function parseBackendError(payload, status) {
  if (payload && typeof payload === 'object') {
    const code = payload.code || payload.errorCode;
    if (code && BACKEND_ERROR_MAP[code]) {
      return new ApiError(BACKEND_ERROR_MAP[code], {
        status,
        code,
        fieldErrors: payload.errors || payload.fieldErrors || null,
        details: payload,
      });
    }

    // Express validator / Joi / Zod errors array
    let fieldErrors = null;
    if (Array.isArray(payload.errors)) {
      fieldErrors = payload.errors.reduce((acc, item) => {
        const key = item.path || item.param || item.field;
        if (key && item.msg) acc[key] = item.msg;
        return acc;
      }, {});
    } else if (payload.errors && typeof payload.errors === 'object') {
      fieldErrors = payload.errors;
    }

    const rawMessage = payload.message || payload.error || payload.msg;
    if (typeof rawMessage === 'string' && rawMessage.trim()) {
      // ترجمة بعض رسائل Multer / Express الشائعة إن جاءت بالإنجليزية
      if (/file too large/i.test(rawMessage)) {
        return new ApiError(BACKEND_ERROR_MAP.LIMIT_FILE_SIZE, { status, code: 'LIMIT_FILE_SIZE', fieldErrors });
      }
      if (/unexpected field|too many files/i.test(rawMessage)) {
        return new ApiError(BACKEND_ERROR_MAP.LIMIT_FILE_COUNT, { status, code: 'LIMIT_FILE_COUNT', fieldErrors });
      }
      if (/invalid file type|unsupported/i.test(rawMessage)) {
        return new ApiError(BACKEND_ERROR_MAP.INVALID_FILE_TYPE, { status, code: 'INVALID_FILE_TYPE', fieldErrors });
      }
      return new ApiError(rawMessage, { status, code: code || 'BACKEND_ERROR', fieldErrors, details: payload });
    }
  }

  if (status === 401) return new ApiError(BACKEND_ERROR_MAP.UNAUTHORIZED, { status, code: 'UNAUTHORIZED' });
  if (status === 403) return new ApiError(BACKEND_ERROR_MAP.FORBIDDEN, { status, code: 'FORBIDDEN' });
  if (status === 404) return new ApiError(BACKEND_ERROR_MAP.NOT_FOUND, { status, code: 'NOT_FOUND' });
  if (status === 413) return new ApiError(BACKEND_ERROR_MAP.LIMIT_FILE_SIZE, { status, code: 'LIMIT_FILE_SIZE' });
  if (status === 415) return new ApiError(BACKEND_ERROR_MAP.INVALID_FILE_TYPE, { status, code: 'INVALID_FILE_TYPE' });
  if (status === 422 || status === 400) return new ApiError(BACKEND_ERROR_MAP.VALIDATION_ERROR, { status, code: 'VALIDATION_ERROR' });
  if (status >= 500) {
    return new ApiError('حدث خطأ داخلي في الخادم. يرجى المحاولة مرة أخرى بعد قليل.', { status, code: 'SERVER_ERROR' });
  }

  return new ApiError('تعذر إتمام الطلب. يرجى التحقق من اتصالك بالإنترنت والمحاولة مجدداً.', { status, code: 'NETWORK_ERROR' });
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

/**
 * طلب JSON موحد عبر fetch يدعم المهلة الزمنية وتمرير التوكن.
 */
export async function request(endpoint, { method = 'GET', body, headers = {}, params, auth = false } = {}) {
  const url = new URL(`${ENV.API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`);

  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ENV.API_TIMEOUT_MS);

  const finalHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (body && !(body instanceof FormData)) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  // تحديد رأس يميز المزود عند الحاجة أثناء الانتقال بين Firebase/Express و VPS
  finalHeaders['X-Data-Provider'] = ENV.DATA_PROVIDER;

  try {
    const response = await fetch(url.toString(), {
      method,
      headers: finalHeaders,
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const payload = isJson ? await response.json().catch(() => null) : await response.text().catch(() => null);

    if (!response.ok) {
      throw parseBackendError(payload, response.status);
    }

    return payload;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err?.name === 'AbortError') {
      throw new ApiError('استغرق الاتصال بالخادم وقتاً أطول من المعتاد. يرجى المحاولة مرة أخرى.', {
        status: 408,
        code: 'TIMEOUT',
      });
    }
    throw new ApiError('تعذر الاتصال بالخادم حالياً. تأكد من اتصالك بالإنترنت أو تشغيل السيرفر.', {
      status: 0,
      code: 'NETWORK_ERROR',
      details: err,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * رفع ملفات multipart/form-data مع تتبع نسبة التقدم الحقيقية (Upload Progress).
 */
export function uploadMultipart(endpoint, formData, { onProgress, auth = true } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const url = `${ENV.API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    xhr.open('POST', url, true);
    xhr.timeout = ENV.API_TIMEOUT_MS * 4; // مهلة أطول لرفع الصور

    if (auth) {
      const token = getStoredToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }
    }
    xhr.setRequestHeader('X-Data-Provider', ENV.DATA_PROVIDER);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      let payload = null;
      try {
        payload = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        payload = xhr.responseText;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(payload);
      } else {
        reject(parseBackendError(payload, xhr.status));
      }
    };

    xhr.onerror = () => {
      reject(
        new ApiError('انقطع الاتصال أثناء رفع الصور. يرجى المحاولة مرة أخرى.', {
          status: 0,
          code: 'UPLOAD_NETWORK_ERROR',
        })
      );
    };

    xhr.ontimeout = () => {
      reject(
        new ApiError('انتهت مهلة رفع الصور. تأكد من سرعة الإنترنت أو حجم الصور.', {
          status: 408,
          code: 'UPLOAD_TIMEOUT',
        })
      );
    };

    xhr.send(formData);
  });
}
