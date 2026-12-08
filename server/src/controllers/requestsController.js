import * as requestsService from '../services/requestsService.js';
import { asyncHandler, sendSuccess } from '../utils/asyncHandler.js';

export const listRequests = asyncHandler(async (_req, res) => {
  const items = await requestsService.listSpecialRequests();
  return sendSuccess(res, { data: items });
});

export const createRequest = asyncHandler(async (req, res) => {
  const created = await requestsService.createSpecialRequest(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'تم استلام طلبك بنجاح، سيتواصل معك فريق المبيعات قريباً.',
    data: created,
  });
});

export const updateRequestStatus = asyncHandler(async (req, res) => {
  const updated = await requestsService.updateSpecialRequestStatus(req.params.id, req.body.status);
  return sendSuccess(res, {
    message: 'تم تحديث حالة الطلب بنجاح.',
    data: updated,
  });
});
