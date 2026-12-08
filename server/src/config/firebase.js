import admin from 'firebase-admin';
import { ENV } from './env.js';
import { AppError } from '../utils/AppError.js';

let initialized = false;

function resolveCredential() {
  if (ENV.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const parsed = JSON.parse(ENV.FIREBASE_SERVICE_ACCOUNT_JSON);
      return admin.credential.cert(parsed);
    } catch {
      throw new AppError('تنسيق FIREBASE_SERVICE_ACCOUNT_JSON غير صالح.', {
        statusCode: 500,
        code: 'FIREBASE_CONFIG_ERROR',
      });
    }
  }

  if (ENV.FIREBASE_PROJECT_ID && ENV.FIREBASE_CLIENT_EMAIL && ENV.FIREBASE_PRIVATE_KEY) {
    return admin.credential.cert({
      projectId: ENV.FIREBASE_PROJECT_ID,
      clientEmail: ENV.FIREBASE_CLIENT_EMAIL,
      privateKey: ENV.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
  }

  throw new AppError(
    'بيانات اعتماد Firebase غير مكتملة. يرجى ضبط FIREBASE_SERVICE_ACCOUNT_JSON أو المفاتيح الفردية في .env.',
    { statusCode: 500, code: 'FIREBASE_CONFIG_ERROR' }
  );
}

export function getFirebaseApp() {
  if (initialized || admin.apps.length > 0) {
    initialized = true;
    return admin.app();
  }

  const credential = resolveCredential();
  const options = { credential };
  if (ENV.FIREBASE_STORAGE_BUCKET) {
    options.storageBucket = ENV.FIREBASE_STORAGE_BUCKET;
  }

  initialized = true;
  return admin.initializeApp(options);
}

export function getFirestoreDb() {
  const app = getFirebaseApp();
  return app.firestore();
}

export function getFirebaseBucket() {
  if (!ENV.FIREBASE_STORAGE_BUCKET) {
    throw new AppError('لم يتم تحديد FIREBASE_STORAGE_BUCKET في ملف .env.', {
      statusCode: 500,
      code: 'FIREBASE_BUCKET_MISSING',
    });
  }
  const app = getFirebaseApp();
  return app.storage().bucket(ENV.FIREBASE_STORAGE_BUCKET);
}

export function getFirebaseAuth() {
  const app = getFirebaseApp();
  return app.auth();
}
