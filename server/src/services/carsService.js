import { getRepositories } from '../repositories/index.js';
import { AppError } from '../utils/AppError.js';
import { deleteCarImages } from './storageService.js';

export async function listCars(query) {
  const { carRepo } = getRepositories();
  return carRepo.findAll(query);
}

export async function getCarById(id) {
  const { carRepo } = getRepositories();
  const car = await carRepo.findById(id);
  if (!car) {
    throw new AppError('السيارة المطلوبة غير موجودة أو تم حذفها.', {
      statusCode: 404,
      code: 'NOT_FOUND',
    });
  }
  return car;
}

function normalizeCarColors(payload) {
  const colors = Array.isArray(payload.availableColors)
    ? Array.from(new Set(payload.availableColors.map((c) => String(c).trim()).filter(Boolean)))
    : [];

  if (colors.length > 0) {
    return {
      ...payload,
      availableColors: colors,
      color:
        payload.color && payload.color !== 'غير محدد'
          ? payload.color
          : colors.join('، '),
    };
  }

  const rawColor = String(payload.color || '').trim();
  const parsedFromColor =
    rawColor && rawColor !== 'غير محدد'
      ? Array.from(new Set(rawColor.split(/[,،]/).map((c) => c.trim()).filter(Boolean)))
      : [];

  return {
    ...payload,
    availableColors: parsedFromColor,
    color: parsedFromColor.length > 0 ? parsedFromColor.join('، ') : 'غير محدد',
  };
}

export async function createCar(payload) {
  const { carRepo } = getRepositories();
  return carRepo.create(normalizeCarColors(payload));
}

export async function updateCar(id, payload) {
  const { carRepo } = getRepositories();
  const existing = await carRepo.findById(id);
  if (!existing) {
    throw new AppError('السيارة المراد تعديلها غير موجودة.', {
      statusCode: 404,
      code: 'NOT_FOUND',
    });
  }

  const updated = await carRepo.update(id, normalizeCarColors(payload));

  // حذف الصور التي أزالها المسؤول أثناء التعديل من Storage
  const oldImages = Array.isArray(existing.images) ? existing.images : [];
  const nextImages = Array.isArray(payload.images) ? payload.images : [];
  const removedImages = oldImages.filter((url) => !nextImages.includes(url));
  if (removedImages.length > 0) {
    await deleteCarImages(removedImages);
  }

  return updated;
}

export async function updateCarStatus(id, availability) {
  const { carRepo } = getRepositories();
  const updated = await carRepo.updateStatus(id, availability);
  if (!updated) {
    throw new AppError('السيارة غير موجودة.', {
      statusCode: 404,
      code: 'NOT_FOUND',
    });
  }
  return updated;
}

export async function deleteCar(id) {
  const { carRepo } = getRepositories();
  const deleted = await carRepo.delete(id);
  if (!deleted) {
    throw new AppError('السيارة المراد حذفها غير موجودة.', {
      statusCode: 404,
      code: 'NOT_FOUND',
    });
  }

  // تنظيف صور السيارة المحذوفة من Storage تلقائياً
  if (Array.isArray(deleted.images) && deleted.images.length > 0) {
    await deleteCarImages(deleted.images);
  }

  return deleted;
}

export async function getStats() {
  const { carRepo } = getRepositories();
  return carRepo.getStats();
}
