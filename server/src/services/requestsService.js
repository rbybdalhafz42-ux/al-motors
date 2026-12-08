import { getRepositories } from '../repositories/index.js';
import { AppError } from '../utils/AppError.js';

export async function listSpecialRequests() {
  const { requestRepo } = getRepositories();
  return requestRepo.findAll();
}

export async function createSpecialRequest(payload) {
  const { requestRepo } = getRepositories();
  return requestRepo.create(payload);
}

export async function updateSpecialRequestStatus(id, status) {
  const { requestRepo } = getRepositories();
  const updated = await requestRepo.updateStatus(id, status);
  if (!updated) {
    throw new AppError('طلب السيارة غير موجود.', {
      statusCode: 404,
      code: 'NOT_FOUND',
    });
  }
  return updated;
}
