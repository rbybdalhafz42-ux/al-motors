import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { getFirebaseAuth } from '../config/firebase.js';
import { AppError } from '../utils/AppError.js';

/**
 * Middleware لحماية مسارات الإدارة والتحقق من هوية وصلاحية الأدمن.
 * يدعم JWT الخاص بالسيرفر، ويمكنه التحقق من Firebase ID Token عند تفعيل Firebase Auth.
 */
export async function requireAdmin(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw new AppError('غير مصرح لك بتنفيذ هذا الإجراء. يرجى تسجيل الدخول أولاً.', {
        statusCode: 401,
        code: 'UNAUTHORIZED',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('رمز التحقق مفقود.', { statusCode: 401, code: 'UNAUTHORIZED' });
    }

    // 1. محاولة التحقق عبر JWT الصادر من السيرفر (يعمل في Firebase & VPS)
    try {
      const decoded = jwt.verify(token, ENV.JWT_SECRET);
      if (decoded.role !== 'admin') {
        throw new AppError('لا تملك صلاحيات المسؤول لتنفيذ هذا الإجراء.', {
          statusCode: 403,
          code: 'FORBIDDEN',
        });
      }
      req.admin = {
        id: decoded.sub,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role,
      };
      return next();
    } catch (jwtErr) {
      if (jwtErr instanceof AppError) throw jwtErr;

      // 2. إذا كان المزود Firebase وجاء توكن Firebase Auth ID مباشرة
      if (ENV.DB_PROVIDER === 'firebase' && jwtErr.name === 'JsonWebTokenError') {
        try {
          const fbDecoded = await getFirebaseAuth().verifyIdToken(token);
          const isAdminClaim = fbDecoded.admin === true || fbDecoded.email === ENV.ADMIN_EMAIL;
          if (!isAdminClaim) {
            throw new AppError('لا تملك صلاحيات المسؤول لتنفيذ هذا الإجراء.', {
              statusCode: 403,
              code: 'FORBIDDEN',
            });
          }
          req.admin = {
            id: fbDecoded.uid,
            email: fbDecoded.email,
            name: fbDecoded.name || ENV.ADMIN_NAME,
            role: 'admin',
          };
          return next();
        } catch (fbErr) {
          if (fbErr instanceof AppError) throw fbErr;
        }
      }

      if (jwtErr.name === 'TokenExpiredError') {
        throw new AppError('انتهت صلاحية جلسة المسؤول. يرجى تسجيل الدخول مرة أخرى.', {
          statusCode: 401,
          code: 'AUTH_TOKEN_EXPIRED',
        });
      }

      throw new AppError('رمز الدخول غير صالح أو منتهي الصلاحية.', {
        statusCode: 401,
        code: 'UNAUTHORIZED',
      });
    }
  } catch (err) {
    next(err);
  }
}
