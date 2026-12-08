import { isMockMode } from '../config/env';
import { ApiError, getStoredToken, request, setStoredToken } from './apiClient';

const ADMIN_USER_KEY = 'alrashid_admin_user';

const DEMO_ADMIN = {
  id: 'admin-1',
  name: 'يوسف سمير الأشرم',
  email: 'admin@alashram-cars.com',
  role: 'صاحب المعرض',
};

function saveAdminProfile(user) {
  try {
    if (user) {
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(ADMIN_USER_KEY);
    }
  } catch {
    // ignore
  }
}

export function getCurrentAdmin() {
  try {
    const raw = localStorage.getItem(ADMIN_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getStoredToken() && getCurrentAdmin());
}

/**
 * تسجيل دخول المسؤول.
 * متوافق مع:
 * - Mock mode للتجربة الفورية
 * - Firebase + Express (/auth/login -> { token, user })
 * - VPS REST API (/auth/login -> { accessToken, admin })
 */
export async function login({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');

  if (!cleanEmail || !cleanPassword) {
    throw new ApiError('يرجى إدخال البريد الإلكتروني وكلمة المرور.', {
      status: 400,
      code: 'VALIDATION_ERROR',
    });
  }

  if (isMockMode()) {
    await new Promise((r) => setTimeout(r, 550));
    if (cleanEmail === 'admin@alashram-cars.com' && cleanPassword === 'Admin@2026') {
      const mockToken = 'mock-jwt-alrashid-' + Date.now();
      setStoredToken(mockToken);
      saveAdminProfile(DEMO_ADMIN);
      return { token: mockToken, user: DEMO_ADMIN };
    }
    throw new ApiError('بيانات الدخول غير صحيحة. تأكد من البريد الإلكتروني وكلمة المرور.', {
      status: 401,
      code: 'AUTH_INVALID_CREDENTIALS',
    });
  }

  const res = await request('/auth/login', {
    method: 'POST',
    body: { email: cleanEmail, password: cleanPassword },
  });

  const token = res?.token || res?.accessToken || res?.data?.token;
  const user = res?.user || res?.admin || res?.data?.user || { email: cleanEmail, name: 'المسؤول' };

  if (!token) {
    throw new ApiError('لم يُعد الخادم رمز التحقق المطلوب للدخول.', { status: 500, code: 'INVALID_AUTH_RESPONSE' });
  }

  setStoredToken(token);
  saveAdminProfile(user);
  return { token, user };
}

export async function logout() {
  if (!isMockMode()) {
    try {
      await request('/auth/logout', { method: 'POST', auth: true });
    } catch {
      // تنظيف الجلسة محلياً حتى لو انتهت الجلسة في السيرفر
    }
  }
  setStoredToken(null);
  saveAdminProfile(null);
}

export async function verifySession() {
  if (!getStoredToken()) return null;

  if (isMockMode()) {
    return getCurrentAdmin();
  }

  try {
    const res = await request('/auth/me', { method: 'GET', auth: true });
    const user = res?.user || res?.data || res;
    saveAdminProfile(user);
    return user;
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      setStoredToken(null);
      saveAdminProfile(null);
    }
    throw err;
  }
}
