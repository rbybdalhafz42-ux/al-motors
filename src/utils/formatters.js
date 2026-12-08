import { ENV } from '../config/env';

export function formatPrice(amount) {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('en-US')} ${ENV.CURRENCY_LABEL}`;
}

export function formatMileage(km) {
  const num = Number(km) || 0;
  if (num === 0) return 'زيرو (0 كم)';
  return `${num.toLocaleString('en-US')} كم`;
}

export function getAvailabilityMeta(availability) {
  switch (availability) {
    case 'reserved':
      return {
        label: 'محجوزة',
        badgeClass:
          'bg-amber-500 text-slate-950 border-amber-600/30 shadow-sm',
        dotClass: 'bg-slate-950',
      };
    case 'sold':
      return {
        label: 'تم البيع',
        badgeClass:
          'bg-slate-800/95 text-white border-slate-700/40 shadow-sm',
        dotClass: 'bg-slate-300',
      };
    case 'available':
    default:
      return {
        label: 'متاحة',
        badgeClass:
          'bg-emerald-600 text-white border-emerald-700/30 shadow-sm',
        dotClass: 'bg-emerald-200',
      };
  }
}

export function buildGeneralWhatsAppLink(customText) {
  const defaultMsg = `مرحباً ${ENV.SHOWROOM_NAME}، أود الاستفسار عن السيارات المتاحة لديكم.`;
  const text = encodeURIComponent(customText || defaultMsg);
  return `https://wa.me/${ENV.WHATSAPP_NUMBER}?text=${text}`;
}

export function buildCarInquiryMessage(car, pageUrl) {
  const url = pageUrl || (typeof window !== 'undefined' ? window.location.href : '');
  return [
    `مرحباً ${ENV.SHOWROOM_NAME}،`,
    `أود الاستفسار عن السيارة التالية:`,
    `• السيارة: ${car.name}`,
    `• الموديل: ${car.model} (${car.year})`,
    `• السعر المعلن: ${formatPrice(car.price)}`,
    `• رابط السيارة: ${url}`,
  ].join('\n');
}

export function buildCarWhatsAppLink(car, pageUrl) {
  const message = buildCarInquiryMessage(car, pageUrl);
  return `https://wa.me/${ENV.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildCarMessengerLink(car, pageUrl) {
  const message = buildCarInquiryMessage(car, pageUrl);
  // m.me يدعم ref أو text في بعض التطبيقات، وننسخ النص للمستخدم أيضاً لضمان سهولة اللصق في ماسينجر
  return `${ENV.MESSENGER_URL}?text=${encodeURIComponent(message)}`;
}

export function formatArabicDate(isoString) {
  if (!isoString) return '';
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}
