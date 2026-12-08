import { ENV, isMockMode } from '../config/env';
import { ApiError } from './apiClient';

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

function uploadSingleToCloudinary(file, cloudName, uploadPreset, onFileProgress) {
  return new Promise((resolve, reject) => {
    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onFileProgress === 'function') {
        onFileProgress(event.loaded / event.total);
      }
    };

    xhr.onload = () => {
      let data = null;
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        data = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && data?.secure_url) {
        resolve(data.secure_url);
        return;
      }

      const rawMsg = data?.error?.message || '';
      if (/file size too large/i.test(rawMsg)) {
        reject(
          new ApiError(
            `حجم الصورة يتجاوز الحد المسموح (${ENV.MAX_IMAGE_SIZE_MB} ميجابايت).`,
            { status: xhr.status || 400, code: 'LIMIT_FILE_SIZE' }
          )
        );
        return;
      }
      if (/invalid image file|unsupported/i.test(rawMsg)) {
        reject(
          new ApiError('صيغة الصورة غير مدعومة. الصيغ المسموحة: JPG، PNG، WEBP.', {
            status: xhr.status || 400,
            code: 'INVALID_FILE_TYPE',
          })
        );
        return;
      }

      reject(
        new ApiError('تعذر رفع الصورة إلى خدمة التخزين السحابي. يرجى المحاولة مرة أخرى.', {
          status: xhr.status || 500,
          code: 'CLOUDINARY_UPLOAD_ERROR',
          details: data,
        })
      );
    };

    xhr.onerror = () => {
      reject(
        new ApiError('تعذر رفع الصورة إلى خدمة التخزين السحابي. يرجى التحقق من اتصالك بالإنترنت.', {
          status: 0,
          code: 'CLOUDINARY_NETWORK_ERROR',
        })
      );
    };

    xhr.send(formData);
  });
}

/**
 * رفع مجموعة صور مباشرة إلى Cloudinary (Unsigned Upload Preset)
 * وإرجاع روابط secure_url لحفظها في Firestore، مع تتبع نسبة التقدم الحقيقية.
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

  const cloudName = ENV.CLOUDINARY.cloudName || 'x7o6tcxr';
  const uploadPreset = ENV.CLOUDINARY.uploadPreset || 'al_motors_cars';
  const uploadedUrls = [];

  for (let i = 0; i < validFiles.length; i++) {
    const secureUrl = await uploadSingleToCloudinary(
      validFiles[i],
      cloudName,
      uploadPreset,
      (fileRatio) => {
        if (typeof onProgress === 'function') {
          const overall = Math.round(((i + fileRatio) / validFiles.length) * 100);
          onProgress(overall);
        }
      }
    );
    uploadedUrls.push(secureUrl);
  }

  if (typeof onProgress === 'function') onProgress(100);
  return uploadedUrls;
}
