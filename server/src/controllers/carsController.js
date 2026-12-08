import * as carsService from '../services/carsService.js';
import { asyncHandler, sendSuccess } from '../utils/asyncHandler.js';

export const listCars = asyncHandler(async (req, res) => {
  const { items, meta } = await carsService.listCars(req.query);
  return sendSuccess(res, { data: items, meta });
});

export const getCarStats = asyncHandler(async (_req, res) => {
  const stats = await carsService.getStats();
  return res.status(200).json({
    success: true,
    stats,
    data: stats,
  });
});

export const getCarById = asyncHandler(async (req, res) => {
  const car = await carsService.getCarById(req.params.id);
  return sendSuccess(res, { data: car });
});

export const createCar = asyncHandler(async (req, res) => {
  const car = await carsService.createCar(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'تمت إضافة السيارة بنجاح.',
    data: car,
  });
});

export const updateCar = asyncHandler(async (req, res) => {
  const car = await carsService.updateCar(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'تم تحديث بيانات السيارة بنجاح.',
    data: car,
  });
});

export const updateCarStatus = asyncHandler(async (req, res) => {
  const car = await carsService.updateCarStatus(req.params.id, req.body.availability);
  return sendSuccess(res, {
    message: 'تم تحديث حالة السيارة بنجاح.',
    data: car,
  });
});

export const deleteCar = asyncHandler(async (req, res) => {
  await carsService.deleteCar(req.params.id);
  return sendSuccess(res, {
    message: 'تم حذف السيارة وصورها بنجاح.',
  });
});
