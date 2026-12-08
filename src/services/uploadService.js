import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { ENV, isMockMode } from '../config/env';
import { getFirebaseStorage } from '../config/firebase';
import { ApiError, parseFirebaseError } from './apiClient';

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

/**
 * التحقق المسبق من ملفات الصور قبل الرفع (النوع، الحجم، والعدد).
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

function buildStoragePath(file) {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const ext = MIME_TO_EXT[file.type] || 'jpg';
  const uniqueId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `cars/${year}/${month}/${Date.now()}-${uniqueId}.${ext}`;
}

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

function uploadSingleToFirebase(storage, file, onFileProgress) {
  return new Promise((resolve, reject) => {
    const storagePath = buildStoragePath(file);
    const storageRef = ref(storage, storagePath);
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
      cacheControl: 'public, max-age=31536000',
    });

    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && typeof onFileProgress === 'function') {
          onFileProgress(snapshot.bytesTransferred / snapshot.totalBytes);
        }
      },
      (err) => reject(parseFirebaseError(err, 'تعذر رفع الصورة إلى Firebase Storage.')),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(parseFirebaseError(err, 'تم رفع الصورة لكن تعذر الحصول على رابط التحميل.'));
        }
      }
    );
  });
}

/**
 * رفع مجموعة صور مباشرة إلى Firebase Storage عبر Firebase Client SDK
 * مع تتبع نسبة التقدم الحقيقية (onProgress) والتراجع الآمن عند فشل أي ملف.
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
      await new Promise((r) => setTimeout(r, 150));
    }
    return uploadedUrls;
  }

  const storage = getFirebaseStorage();
  const uploadedUrls = [];

  try {
    for (let i = 0; i < validFiles.length; i++) {
      const url = await uploadSingleToFirebase(storage, validFiles[i], (fileRatio) => {
        if (typeof onProgress === 'function') {
          const overall = Math.round(((i + fileRatio) / validFiles.length) * 100);
          onProgress(overall);
        }
      });
      uploadedUrls.push(url);
    }
    if (typeof onProgress === 'function') onProgress(100);
    return uploadedUrls;
  } catch (err) {
    await deleteCarImages(uploadedUrls);
    throw parseFirebaseError(err, 'تعذر رفع الصور إلى Firebase Storage.');
  }
}

/**
 * حذف صور سيارة من Firebase Storage عند حذف السيارة أو استبدال صورها.
 */
export async function deleteCarImages(urls = []) {
  if (isMockMode() || !Array.isArray(urls) || urls.length === 0) return;

  try {
    const storage = getFirebaseStorage();
    const firebaseUrls = urls.filter(
      (u) => typeof u === 'string' && u.includes('firebasestorage.googleapis.com')
    );
    await Promise.allSettled(
      firebaseUrls.map((url) => deleteObject(ref(storage, url)))
    );
  } catch {
    // تجاهل أخطاء التنظيف غير الحرجة
  }
}
