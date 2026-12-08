import { ENV, isMockMode } from '../config/env';
import { ApiError, uploadMultipart } from './apiClient';

/**
 * التحقق المسبق من ملفات الصور قبل الرفع لمطابقة قيود الباك إند (Multer / Firebase / VPS).
 * يعيد مصفوفة بالملفات السليمة أو يرمي ApiError واضح بالعربية.
 */
export function validateImageFiles(files, existingCount = 0) {
  const fileList = Array.from(files || []);
  if (fileList.length === 0) {
    throw new ApiError('يرجى اختيار صورة واحدة على الأقل.', { code: 'NO_FILES' });
  }

  if (existingCount + fileList.length > ENV.MAX_IMAGES_PER_CAR) {
    throw new ApiError(
      `الحد الأقصى المسموح به هو ${ENV.MAX_IMAGES_PER_CAR} صور للسيارة الواحدة (يوجد حالياً ${existingCount} صورة).`,
      { code: 'LIMIT_FILE_COUNT' }
    );
  }

  const maxBytes = ENV.MAX_IMAGE_SIZE_MB * 1024 * 1024;
  const invalidTypeFiles = [];
  const oversizedFiles = [];

  fileList.forEach((file) => {
    if (!ENV.ALLOWED_IMAGE_TYPES.includes(file.type)) {
      invalidTypeFiles.push(file.name);
    }
    if (file.size > maxBytes) {
      oversizedFiles.push(`${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} م.ب)`);
    }
  });

  if (invalidTypeFiles.length > 0) {
    throw new ApiError(
      `صيغة غير مدعومة للملف: ${invalidTypeFiles.join('، ')}. الصيغ المقبولة هي JPG و PNG و WEBP فقط.`,
      { code: 'INVALID_FILE_TYPE' }
    );
  }

  if (oversizedFiles.length > 0) {
    throw new ApiError(
      `حجم الصورة يتجاوز الحد الأقصى (${ENV.MAX_IMAGE_SIZE_MB} ميجابايت): ${oversizedFiles.join('، ')}.`,
      { code: 'LIMIT_FILE_SIZE' }
    );
  }

  return fileList;
}

/**
 * ضغط/تحويل الصورة محلياً في وضع التجربة (Mock Mode) حتى تبقى في localStorage بسلاسة.
 */
function fileToCompressedDataUrl(file, maxWidth = 1280, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new ApiError('تعذر قراءة ملف الصورة المختار.', { code: 'FILE_READ_ERROR' }));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * رفع مجموعة صور لسيارة وإرجاع روابطها النهائية من السيرفر (Firebase Storage / VPS).
 * يدعم شريط تقدم حقيقي via onProgress(percent).
 */
export async function uploadCarImages(files, { existingCount = 0, onProgress } = {}) {
  const validFiles = validateImageFiles(files, existingCount);

  if (isMockMode()) {
    const uploadedUrls = [];
    for (let i = 0; i < validFiles.length; i++) {
      const dataUrl = await fileToCompressedDataUrl(validFiles[i]);
      uploadedUrls.push(dataUrl);
      if (typeof onProgress === 'function') {
        const progress = Math.round(((i + 1) / validFiles.length) * 100);
        onProgress(progress);
      }
      await new Promise((r) => setTimeout(r, 180));
    }
    return uploadedUrls;
  }

  // إرسال عبر multipart/form-data متوافق مع Express Multer (حقل "images")
  const formData = new FormData();
  validFiles.forEach((file) => {
    formData.append('images', file);
  });

  const response = await uploadMultipart('/upload/cars', formData, {
    onProgress,
    auth: true,
  });

  // توحيد شكل الاستجابة سواء كانت { urls: [...] } أو { data: { images: [...] } } أو { files: [{ url }] }
  const urls =
    response?.urls ||
    response?.images ||
    response?.data?.urls ||
    response?.data?.images ||
    (Array.isArray(response?.files) ? response.files.map((f) => f.url || f.path) : null);

  if (!Array.isArray(urls) || urls.length === 0) {
    throw new ApiError('تم رفع الملفات لكن استجابة الخادم لم تحتوِ على روابط الصور.', {
      status: 500,
      code: 'INVALID_UPLOAD_RESPONSE',
    });
  }

  return urls;
}
