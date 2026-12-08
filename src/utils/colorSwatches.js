export const PRESET_COLOR_SWATCHES = [
  { name: 'أبيض', hex: '#F8FAFC', isLight: true },
  { name: 'أسود', hex: '#141619', isLight: false },
  { name: 'فضي', hex: '#CBD5E1', isLight: true },
  { name: 'رمادي', hex: '#6B7280', isLight: false },
  { name: 'فيراني', hex: '#4B5563', isLight: false },
  { name: 'أحمر', hex: '#DC2626', isLight: false },
  { name: 'نبيتي', hex: '#7F1D1D', isLight: false },
  { name: 'أزرق', hex: '#2563EB', isLight: false },
  { name: 'كحلي', hex: '#1E3A5F', isLight: false },
  { name: 'برونزي', hex: '#8C6239', isLight: false },
  { name: 'بيج', hex: '#D6C4A3', isLight: true },
  { name: 'ذهبي', hex: '#CA8A04', isLight: false },
  { name: 'أخضر', hex: '#15803D', isLight: false },
];

const KEYWORD_SWATCHES = [
  { keywords: ['أبيض', 'ابيض', 'لؤلؤي', 'اوف وايت'], hex: '#F8FAFC', isLight: true },
  { keywords: ['أسود', 'اسود', 'أوبسيديان'], hex: '#141619', isLight: false },
  { keywords: ['فضي', 'سيلفر'], hex: '#CBD5E1', isLight: true },
  { keywords: ['فيراني', 'انثراسيت'], hex: '#4B5563', isLight: false },
  { keywords: ['رمادي', 'رصاصي'], hex: '#6B7280', isLight: false },
  { keywords: ['نبيتي', 'عنابي', 'خمري'], hex: '#7F1D1D', isLight: false },
  { keywords: ['أحمر', 'احمر'], hex: '#DC2626', isLight: false },
  { keywords: ['كحلي', 'ازرق غامق'], hex: '#1E3A5F', isLight: false },
  { keywords: ['سماوي', 'لبني'], hex: '#38BDF8', isLight: true },
  { keywords: ['أزرق', 'ازرق'], hex: '#2563EB', isLight: false },
  { keywords: ['برونزي', 'بني', 'كاكاوي', 'موكا'], hex: '#8C6239', isLight: false },
  { keywords: ['بيج', 'شامبين'], hex: '#D6C4A3', isLight: true },
  { keywords: ['ذهبي'], hex: '#CA8A04', isLight: false },
  { keywords: ['أخضر', 'اخضر', 'زيتي'], hex: '#15803D', isLight: false },
  { keywords: ['برتقالي', 'نحاسي'], hex: '#EA580C', isLight: false },
  { keywords: ['أصفر', 'اصفر'], hex: '#EAB308', isLight: true },
];

export function resolveColorSwatch(colorName) {
  const clean = String(colorName || '').trim().toLowerCase();
  if (!clean || clean === 'غير محدد') {
    return { hex: '#94A3B8', isLight: false };
  }

  for (const entry of KEYWORD_SWATCHES) {
    if (entry.keywords.some((kw) => clean.includes(kw))) {
      return { hex: entry.hex, isLight: entry.isLight };
    }
  }

  return { hex: '#94A3B8', isLight: false };
}
