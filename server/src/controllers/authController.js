import { loginAdmin } from '../services/authService.js';
import { asyncHandler, sendSuccess } from '../utils/asyncHandler.js';

export const login = asyncHandler(async (req, res) => {
  const { token, user } = await loginAdmin(req.body);
  return res.status(200).json({
    success: true,
    token,
    user,
  });
});

export const logout = asyncHandler(async (_req, res) => {
  return sendSuccess(res, { message: 'تم تسجيل الخروج بنجاح.' });
});

export const me = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.admin,
  });
});
