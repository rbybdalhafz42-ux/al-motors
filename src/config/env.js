const parseNumber = (val, fallback) => {
  const parsed = Number(val);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const rawAllowedTypes = import.meta.env.VITE_ALLOWED_IMAGE_TYPES || 'image/jpeg,image/png,image/webp';

export const ENV = {
  DATA_PROVIDER: import.meta.env.VITE_DATA_PROVIDER || 'firebase', // 'firebase' | 'mock'

  // إعدادات Firebase Web SDK
  FIREBASE: {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  },

  // إعدادات Cloudinary لرفع الصور
  CLOUDINARY: {
    cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'x7o6tcxr',
    uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'al_motors_cars',
  },

  // قيود رفع الصور
  MAX_IMAGE_SIZE_MB: parseNumber(import.meta.env.VITE_MAX_IMAGE_SIZE_MB, 5),
  MAX_IMAGES_PER_CAR: parseNumber(import.meta.env.VITE_MAX_IMAGES_PER_CAR, 10),
  ALLOWED_IMAGE_TYPES: rawAllowedTypes
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean),

  // هوية وبيانات التواصل للمعرض
  SHOWROOM_NAME: import.meta.env.VITE_SHOWROOM_NAME || 'الأشرم لتجارة السيارات',
  SHOWROOM_SLOGAN: import.meta.env.VITE_SHOWROOM_SLOGAN || 'الأشرم يعني الثقة',
  WHATSAPP_NUMBER: (import.meta.env.VITE_WHATSAPP_NUMBER || '201070700592').replace(/[^\d]/g, ''),
  FACEBOOK_PAGE_URL:
    import.meta.env.VITE_FACEBOOK_PAGE_URL || 'https://www.facebook.com/100057700898446/',
  MESSENGER_URL: import.meta.env.VITE_MESSENGER_URL || 'https://m.me/100057700898446',
  MAP_URL: import.meta.env.VITE_MAP_URL || 'https://maps.app.goo.gl/Y8bFtGcWVhvmxWL56',
  PHONE_DISPLAY: import.meta.env.VITE_PHONE_DISPLAY || '01070700592',
  CURRENCY_LABEL: import.meta.env.VITE_CURRENCY_LABEL || 'ج.م',
};

export const isMockMode = () => ENV.DATA_PROVIDER === 'mock';
export const isFirebaseMode = () => ENV.DATA_PROVIDER === 'firebase';
