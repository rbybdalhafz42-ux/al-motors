import { v4 as uuidv4 } from 'uuid';
import { getRepositories } from '../repositories/index.js';
import { AppError } from '../utils/AppError.js';

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function buildUniqueStoragePath(mimeType) {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const ext = MIME_TO_EXT[mimeType] || 'jpg';
  return `cars/${year}/${month}/${Date.now()}-${uuidv4()}.${ext}`;
}

export async function uploadCarImages(files = []) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new AppError('يرجى اختيار صورة واحدة على الأقل للرفع.', {
      statusCode: 400,
      code: 'NO_FILES',
    });
  }

  const { storageRepo } = getRepositories();
  const uploaded = [];

  try {
    for (const file of files) {
      const storagePath = buildUniqueStoragePath(file.mimetype);
      const result = await storageRepo.uploadFile({
        buffer: file.buffer,
        storagePath,
        mimeType: file.mimetype,
      });
      uploaded.push(result);
    }
    return uploaded;
  } catch (err) {
    // التراجع وتنظيف الصور التي رُفعت في هذه الدفعة إذا فشل أحد الملفات
    await Promise.allSettled(uploaded.map((item) => storageRepo.deleteFile(item.path)));
    throw err;
  }
}

export async function deleteCarImages(urlsOrPaths = []) {
  if (!Array.isArray(urlsOrPaths) || urlsOrPaths.length === 0) return;
  const { storageRepo } = getRepositories();
  await Promise.allSettled(urlsOrPaths.map((target) => storageRepo.deleteFile(target)));
}
