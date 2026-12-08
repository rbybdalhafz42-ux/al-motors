import { uploadCarImages } from '../services/storageService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const uploadCars = asyncHandler(async (req, res) => {
  const uploaded = await uploadCarImages(req.files);
  return res.status(201).json({
    success: true,
    message: 'تم رفع الصور بنجاح.',
    urls: uploaded.map((item) => item.url),
    files: uploaded,
  });
});
