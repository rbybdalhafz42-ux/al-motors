const parseNumber = (val, fallback) => {
  const parsed = Number(val);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const rawAllowedTypes = import.meta.env.VITE_ALLOWED_IMAGE_TYPES || 'image/jpeg,image/png,image/webp';

export const ENV = {
  DATA_PROVIDER: import.meta.env.VITE_DATA_PROVIDER || 'mock', // 'mock' | 'firebase-express' | 'vps'
  API_BASE_URL: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, ''),
  API_TIMEOUT_MS: parseNumber(import.meta.env.VITE_API_TIMEOUT_MS, 15000),

  // قيود الرفع المتوافقة مع Express Multer / Firebase Storage / VPS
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
