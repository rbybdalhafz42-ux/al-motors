import multer from 'multer';
import { ENV } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  if (!ENV.ALLOWED_IMAGE_TYPES_LIST.includes(file.mimetype)) {
    return cb(
      new AppError('صيغة الصورة غير مدعومة. الصيغ المسموحة هي JPG و PNG و WEBP فقط.', {
        statusCode: 415,
        code: 'INVALID_FILE_TYPE',
      })
    );
  }
  return cb(null, true);
}

const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: ENV.MAX_IMAGE_SIZE_BYTES,
    files: ENV.MAX_IMAGES_PER_CAR,
  },
});

export const uploadCarImagesMiddleware = uploadMiddleware.array('images', ENV.MAX_IMAGES_PER_CAR);
