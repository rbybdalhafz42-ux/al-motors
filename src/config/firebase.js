import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { ENV } from './env';
import { ApiError } from '../services/apiClient';

let cachedApp = null;
let cachedAuth = null;
let cachedDb = null;
let cachedStorage = null;

export function isFirebaseConfigured() {
  const { apiKey, authDomain, projectId, appId } = ENV.FIREBASE;
  return Boolean(apiKey && authDomain && projectId && appId);
}

export function getFirebaseApp() {
  if (cachedApp) return cachedApp;

  if (!isFirebaseConfigured()) {
    throw new ApiError(
      'إعدادات Firebase غير مكتملة. يرجى إضافة متغيرات VITE_FIREBASE_* في ملف .env أو في إعدادات Vercel.',
      { status: 500, code: 'FIREBASE_CONFIG_MISSING' }
    );
  }

  cachedApp = getApps().length > 0 ? getApp() : initializeApp(ENV.FIREBASE);
  return cachedApp;
}

export function getFirebaseAuth() {
  if (!cachedAuth) {
    cachedAuth = getAuth(getFirebaseApp());
  }
  return cachedAuth;
}

export function getFirestoreDb() {
  if (!cachedDb) {
    cachedDb = getFirestore(getFirebaseApp());
  }
  return cachedDb;
}

export function getFirebaseStorage() {
  if (!cachedStorage) {
    cachedStorage = getStorage(getFirebaseApp());
  }
  return cachedStorage;
}
