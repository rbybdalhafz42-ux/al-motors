import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { isMockMode } from '../config/env';
import { getFirebaseAuth, isFirebaseConfigured } from '../config/firebase';
import { ApiError, parseFirebaseError } from './apiClient';

const ADMIN_USER_KEY = 'alrashid_admin_user';
const MOCK_TOKEN_KEY = 'alrashid_admin_token';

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
    // ignore storage errors
  }
}

function mapFirebaseUser(fbUser) {
  if (!fbUser) return null;
  return {
    id: fbUser.uid,
    name: fbUser.displayName || 'يوسف سمير الأشرم',
    email: fbUser.email || '',
    role: 'صاحب المعرض',
  };
}

export function getCurrentAdmin() {
  if (!isMockMode() && isFirebaseConfigured()) {
    try {
      const auth = getFirebaseAuth();
      if (auth.currentUser) {
        return mapFirebaseUser(auth.currentUser);
      }
    } catch {
      // ignore if firebase isn't initialized yet
    }
  }

  try {
    const raw = localStorage.getItem(ADMIN_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  if (isMockMode()) {
    try {
      return Boolean(localStorage.getItem(MOCK_TOKEN_KEY) && getCurrentAdmin());
    } catch {
      return false;
    }
  }

  if (!isFirebaseConfigured()) return false;

  try {
    const auth = getFirebaseAuth();
    return Boolean(auth.currentUser || getCurrentAdmin());
  } catch {
    return false;
  }
}

/**
 * تسجيل دخول المسؤول عبر Firebase Authentication مباشرة (signInWithEmailAndPassword)
 * أو وضع التجربة المحلي (Mock Mode).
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
    await new Promise((r) => setTimeout(r, 400));
    if (cleanEmail === 'admin@alashram-cars.com' && cleanPassword === 'Admin@2026') {
      const mockToken = 'mock-session-' + Date.now();
      localStorage.setItem(MOCK_TOKEN_KEY, mockToken);
      saveAdminProfile(DEMO_ADMIN);
      return { token: mockToken, user: DEMO_ADMIN };
    }
    throw new ApiError('البريد الإلكتروني أو كلمة المرور غير صحيحة.', {
      status: 401,
      code: 'AUTH_INVALID_CREDENTIALS',
    });
  }

  try {
    const auth = getFirebaseAuth();
    const credential = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
    const user = mapFirebaseUser(credential.user);
    const token = await credential.user.getIdToken();
    saveAdminProfile(user);
    return { token, user };
  } catch (err) {
    throw parseFirebaseError(err, 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
  }
}

export async function logout() {
  if (isMockMode()) {
    try {
      localStorage.removeItem(MOCK_TOKEN_KEY);
    } catch {
      // ignore
    }
    saveAdminProfile(null);
    return;
  }

  try {
    if (isFirebaseConfigured()) {
      const auth = getFirebaseAuth();
      await signOut(auth);
    }
  } catch {
    // تنظيف الجلسة محلياً
  } finally {
    saveAdminProfile(null);
  }
}

/**
 * التحقق من الجلسة الحالية عند إعادة تحميل الصفحة وانتظار استعادة حالة Firebase Auth.
 */
export async function verifySession() {
  if (isMockMode()) {
    return isAuthenticated() ? getCurrentAdmin() : null;
  }

  if (!isFirebaseConfigured()) {
    saveAdminProfile(null);
    return null;
  }

  const auth = getFirebaseAuth();
  if (typeof auth.authStateReady === 'function') {
    await auth.authStateReady();
  } else {
    await new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, () => {
        unsubscribe();
        resolve();
      });
    });
  }

  if (auth.currentUser) {
    const user = mapFirebaseUser(auth.currentUser);
    saveAdminProfile(user);
    return user;
  }

  saveAdminProfile(null);
  return null;
}
