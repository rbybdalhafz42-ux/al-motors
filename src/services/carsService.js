import { isMockMode } from '../config/env';
import { INITIAL_MOCK_CARS, INITIAL_SPECIAL_REQUESTS } from '../data/mockCars';
import { ApiError, request } from './apiClient';

const MOCK_CARS_STORAGE_KEY = 'alrashid_cars_inventory_v1';
const MOCK_REQUESTS_STORAGE_KEY = 'alrashid_special_requests_v1';

/**
 * تطبيع شكل بيانات السيارة بغض النظر عن مصدر الباك إند (Firebase / Express / VPS Mongo / SQL).
 */
export function normalizeCar(raw) {
  if (!raw) return null;
  const images = Array.isArray(raw.images)
    ? raw.images.filter(Boolean)
    : raw.image
      ? [raw.image]
      : [];

  const availableColors = Array.isArray(raw.availableColors)
    ? Array.from(new Set(raw.availableColors.map((c) => String(c).trim()).filter(Boolean)))
    : raw.color && raw.color !== 'غير محدد'
      ? Array.from(
          new Set(
            String(raw.color)
              .split(/[,،]/)
              .map((c) => c.trim())
              .filter(Boolean)
          )
        )
      : [];

  return {
    id: raw.id || raw._id || String(Date.now()),
    name: raw.name || `${raw.brand || ''} ${raw.model || ''}`.trim(),
    brand: raw.brand || '',
    model: raw.model || '',
    year: Number(raw.year) || new Date().getFullYear(),
    price: Number(raw.price) || 0,
    mileage: Number(raw.mileage ?? 0),
    engineCapacity: raw.engineCapacity || raw.engine || 'غير محدد',
    transmission: raw.transmission || 'أوتوماتيك',
    fuelType: raw.fuelType || 'بنزين',
    color: raw.color || (availableColors.length > 0 ? availableColors.join('، ') : 'غير محدد'),
    availableColors,
    condition: raw.condition || (Number(raw.mileage) === 0 ? 'جديد' : 'مستعمل'),
    availability: raw.availability || raw.status || 'available',
    images: images.length > 0 ? images : ['/images/hero-showroom.jpg'],
    description: raw.description || '',
    features: Array.isArray(raw.features) ? raw.features : [],
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

function loadMockCars() {
  try {
    const saved = localStorage.getItem(MOCK_CARS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }
  localStorage.setItem(MOCK_CARS_STORAGE_KEY, JSON.stringify(INITIAL_MOCK_CARS));
  return [...INITIAL_MOCK_CARS];
}

function saveMockCars(cars) {
  try {
    localStorage.setItem(MOCK_CARS_STORAGE_KEY, JSON.stringify(cars));
  } catch {
    throw new ApiError('مساحة التخزين المؤقت للمتصفح ممتلئة. يرجى تقليل حجم أو عدد الصور في وضع التجربة.', {
      code: 'STORAGE_QUOTA_EXCEEDED',
    });
  }
}

function loadMockRequests() {
  try {
    const saved = localStorage.getItem(MOCK_REQUESTS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback
  }
  localStorage.setItem(MOCK_REQUESTS_STORAGE_KEY, JSON.stringify(INITIAL_SPECIAL_REQUESTS));
  return [...INITIAL_SPECIAL_REQUESTS];
}

function saveMockRequests(items) {
  try {
    localStorage.setItem(MOCK_REQUESTS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

const delay = (ms = 280) => new Promise((r) => setTimeout(r, ms));

/**
 * التحقق من حقول السيارة المطلوبة قبل إرسالها للباك إند.
 */
function validateCarPayload(payload) {
  const fieldErrors = {};
  if (!String(payload.name || '').trim()) fieldErrors.name = 'اسم السيارة مطلوب.';
  if (!String(payload.brand || '').trim()) fieldErrors.brand = 'الماركة مطلوبة.';
  if (!String(payload.model || '').trim()) fieldErrors.model = 'الموديل مطلوب.';
  if (!payload.year || Number(payload.year) < 1980 || Number(payload.year) > 2030) {
    fieldErrors.year = 'يرجى إدخال سنة صنع صحيحة.';
  }
  if (!payload.price || Number(payload.price) <= 0) {
    fieldErrors.price = 'يرجى إدخال سعر صحيح أكبر من صفر.';
  }
  if (payload.mileage === '' || payload.mileage === null || Number(payload.mileage) < 0) {
    fieldErrors.mileage = 'يرجى إدخال الكيلومترات (0 للسيارات الجديدة).';
  }
  if (!Array.isArray(payload.images) || payload.images.length === 0) {
    fieldErrors.images = 'يرجى رفع صورة واحدة على الأقل للسيارة.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('يرجى استكمال الحقول المطلوبة قبل الحفظ.', {
      status: 400,
      code: 'VALIDATION_ERROR',
      fieldErrors,
    });
  }
}

/**
 * جلب قائمة السيارات مع دعم الفلترة والبحث.
 */
export async function getCars(filters = {}) {
  if (isMockMode()) {
    await delay(260);
    let cars = loadMockCars().map(normalizeCar);

    const {
      search = '',
      status = 'all',
      brand = 'all',
      transmission = 'all',
      year = 'all',
      priceRange = 'all',
      sort = 'newest',
    } = filters;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      cars = cars.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.brand.toLowerCase().includes(q) ||
          c.model.toLowerCase().includes(q) ||
          String(c.year).includes(q)
      );
    }

    if (status && status !== 'all') {
      if (status === 'جديد' || status === 'مستعمل') {
        cars = cars.filter((c) => c.condition === status);
      } else if (status === 'محجوز') {
        cars = cars.filter((c) => c.availability === 'reserved');
      } else if (status === 'مباع') {
        cars = cars.filter((c) => c.availability === 'sold');
      } else {
        cars = cars.filter((c) => c.availability === status || c.condition === status);
      }
    }

    if (brand && brand !== 'all') {
      cars = cars.filter((c) => c.brand === brand);
    }

    if (transmission && transmission !== 'all') {
      cars = cars.filter((c) => c.transmission === transmission);
    }

    if (year && year !== 'all') {
      cars = cars.filter((c) => String(c.year) === String(year));
    }

    if (priceRange && priceRange !== 'all') {
      cars = cars.filter((c) => {
        if (priceRange === 'under_2m') return c.price < 2000000;
        if (priceRange === '2m_to_4m') return c.price >= 2000000 && c.price <= 4000000;
        if (priceRange === 'over_4m') return c.price > 4000000;
        return true;
      });
    }

    cars.sort((a, b) => {
      if (sort === 'price_asc') return a.price - b.price;
      if (sort === 'price_desc') return b.price - a.price;
      if (sort === 'year_desc') return b.year - a.year;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return cars;
  }

  const res = await request('/cars', { params: filters });
  const list = Array.isArray(res) ? res : res?.cars || res?.data || [];
  return list.map(normalizeCar);
}

/**
 * جلب تفاصيل سيارة واحدة بالمعرّف.
 */
export async function getCarById(id) {
  if (isMockMode()) {
    await delay(200);
    const cars = loadMockCars().map(normalizeCar);
    const found = cars.find((c) => String(c.id) === String(id));
    if (!found) {
      throw new ApiError('السيارة المطلوبة غير موجودة أو تم حذفها من المعرض.', {
        status: 404,
        code: 'NOT_FOUND',
      });
    }
    return found;
  }

  const res = await request(`/cars/${id}`);
  return normalizeCar(res?.car || res?.data || res);
}

/**
 * إضافة سيارة جديدة (محمي للأدمن).
 */
export async function createCar(payload) {
  validateCarPayload(payload);

  if (isMockMode()) {
    await delay(300);
    const cars = loadMockCars();
    const newCar = normalizeCar({
      ...payload,
      id: `car-${Date.now()}`,
      createdAt: new Date().toISOString(),
    });
    const updated = [newCar, ...cars];
    saveMockCars(updated);
    return newCar;
  }

  const res = await request('/cars', {
    method: 'POST',
    body: payload,
    auth: true,
  });
  return normalizeCar(res?.car || res?.data || res);
}

/**
 * تعديل بيانات سيارة (محمي للأدمن).
 */
export async function updateCar(id, payload) {
  validateCarPayload(payload);

  if (isMockMode()) {
    await delay(280);
    const cars = loadMockCars();
    const idx = cars.findIndex((c) => String(c.id) === String(id));
    if (idx === -1) {
      throw new ApiError('السيارة المراد تعديلها غير موجودة.', { status: 404, code: 'NOT_FOUND' });
    }
    const updatedCar = normalizeCar({ ...cars[idx], ...payload, id });
    cars[idx] = updatedCar;
    saveMockCars(cars);
    return updatedCar;
  }

  const res = await request(`/cars/${id}`, {
    method: 'PUT',
    body: payload,
    auth: true,
  });
  return normalizeCar(res?.car || res?.data || res);
}

/**
 * تغيير حالة التوفر السريع (متاحة / محجوزة / تم البيع).
 */
export async function updateCarStatus(id, availability) {
  if (isMockMode()) {
    await delay(180);
    const cars = loadMockCars();
    const idx = cars.findIndex((c) => String(c.id) === String(id));
    if (idx === -1) {
      throw new ApiError('السيارة غير موجودة.', { status: 404, code: 'NOT_FOUND' });
    }
    cars[idx] = { ...cars[idx], availability };
    saveMockCars(cars);
    return normalizeCar(cars[idx]);
  }

  const res = await request(`/cars/${id}/status`, {
    method: 'PATCH',
    body: { availability },
    auth: true,
  });
  return normalizeCar(res?.car || res?.data || res);
}

/**
 * حذف سيارة (محمي للأدمن).
 */
export async function deleteCar(id) {
  if (isMockMode()) {
    await delay(220);
    const cars = loadMockCars();
    const filtered = cars.filter((c) => String(c.id) !== String(id));
    saveMockCars(filtered);
    return { success: true };
  }

  return request(`/cars/${id}`, { method: 'DELETE', auth: true });
}

/**
 * إحصائيات سريعة للوحة تحكم الأدمن.
 */
export async function getShowroomStats() {
  if (isMockMode()) {
    const cars = loadMockCars().map(normalizeCar);
    return {
      total: cars.length,
      available: cars.filter((c) => c.availability === 'available').length,
      reserved: cars.filter((c) => c.availability === 'reserved').length,
      sold: cars.filter((c) => c.availability === 'sold').length,
    };
  }

  const res = await request('/cars/stats', { auth: true });
  return res?.stats || res?.data || res;
}

/**
 * إرسال طلب سيارة خاصة من العميل.
 */
export async function submitSpecialRequest(payload) {
  const fieldErrors = {};
  if (!String(payload.customerName || '').trim()) {
    fieldErrors.customerName = 'يرجى إدخال الاسم.';
  }
  const phoneDigits = String(payload.phone || '').replace(/[^\d+]/g, '');
  if (phoneDigits.length < 9) {
    fieldErrors.phone = 'يرجى إدخال رقم هاتف صحيح للتواصل.';
  }
  if (!String(payload.requestedCar || '').trim()) {
    fieldErrors.requestedCar = 'يرجى تحديد السيارة والموديل المطلوب.';
  }
  if (!String(payload.budget || '').trim()) {
    fieldErrors.budget = 'يرجى كتابة الميزانية التقريبية.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('يرجى تصحيح الأخطاء الموضحة في النموذج.', {
      status: 400,
      code: 'VALIDATION_ERROR',
      fieldErrors,
    });
  }

  if (isMockMode()) {
    await delay(350);
    const list = loadMockRequests();
    const item = {
      id: `req-${Date.now()}`,
      customerName: payload.customerName.trim(),
      phone: payload.phone.trim(),
      requestedCar: payload.requestedCar.trim(),
      budget: payload.budget.trim(),
      notes: (payload.notes || '').trim(),
      status: 'جديد',
      createdAt: new Date().toISOString(),
    };
    saveMockRequests([item, ...list]);
    return item;
  }

  const res = await request('/special-requests', {
    method: 'POST',
    body: payload,
  });
  return res?.request || res?.data || res;
}

/**
 * جلب طلبات السيارات الخاصة (للأدمن).
 */
export async function getSpecialRequests() {
  if (isMockMode()) {
    await delay(200);
    return loadMockRequests();
  }

  const res = await request('/special-requests', { auth: true });
  return Array.isArray(res) ? res : res?.requests || res?.data || [];
}

/**
 * تحديث حالة طلب سيارة خاصة.
 */
export async function updateSpecialRequestStatus(id, status) {
  if (isMockMode()) {
    await delay(150);
    const list = loadMockRequests();
    const updated = list.map((item) => (item.id === id ? { ...item, status } : item));
    saveMockRequests(updated);
    return updated.find((item) => item.id === id);
  }

  const res = await request(`/special-requests/${id}`, {
    method: 'PATCH',
    body: { status },
    auth: true,
  });
  return res?.request || res?.data || res;
}
