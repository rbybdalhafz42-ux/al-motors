import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
} from 'firebase/firestore';
import { isMockMode } from '../config/env';
import { getFirestoreDb } from '../config/firebase';
import { INITIAL_MOCK_CARS, INITIAL_SPECIAL_REQUESTS } from '../data/mockCars';
import { ApiError, parseFirebaseError } from './apiClient';
import { deleteCarImages } from './uploadService';

const CARS_COLLECTION = 'cars';
const REQUESTS_COLLECTION = 'special_requests';
const MOCK_CARS_STORAGE_KEY = 'alrashid_cars_inventory_v1';
const MOCK_REQUESTS_STORAGE_KEY = 'alrashid_special_requests_v1';

function toIsoDate(value) {
  if (!value) return new Date().toISOString();
  if (typeof value?.toDate === 'function') {
    return value.toDate().toISOString();
  }
  return String(value);
}

/**
 * تطبيع بيانات السيارة من Firestore أو من بيانات التجربة المحلية.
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
    createdAt: toIsoDate(raw.createdAt),
  };
}

function normalizeRequest(raw) {
  if (!raw) return null;
  return {
    id: raw.id || String(Date.now()),
    customerName: raw.customerName || '',
    phone: raw.phone || '',
    requestedCar: raw.requestedCar || '',
    budget: raw.budget || '',
    notes: raw.notes || '',
    status: raw.status || 'جديد',
    createdAt: toIsoDate(raw.createdAt),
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

const delay = (ms = 220) => new Promise((r) => setTimeout(r, ms));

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

function prepareCarDocData(payload) {
  const colors = Array.isArray(payload.availableColors)
    ? Array.from(new Set(payload.availableColors.map((c) => String(c).trim()).filter(Boolean)))
    : [];

  return {
    name: String(payload.name || '').trim(),
    brand: String(payload.brand || '').trim(),
    model: String(payload.model || '').trim(),
    year: Number(payload.year),
    price: Number(payload.price),
    mileage: Number(payload.mileage ?? 0),
    engineCapacity: String(payload.engineCapacity || '').trim() || 'غير محدد',
    transmission: payload.transmission || 'أوتوماتيك',
    fuelType: payload.fuelType || 'بنزين',
    availableColors: colors,
    color: colors.length > 0 ? colors.join('، ') : String(payload.color || '').trim() || 'غير محدد',
    condition: payload.condition || 'مستعمل',
    availability: payload.availability || 'available',
    description: String(payload.description || '').trim(),
    features: Array.isArray(payload.features) ? payload.features : [],
    images: Array.isArray(payload.images) ? payload.images.filter(Boolean) : [],
  };
}

function applyCarFilters(carsList, filters = {}) {
  let cars = [...carsList];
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

/**
 * جلب قائمة السيارات مباشرة من Firestore (getDocs) مع الفلترة والبحث.
 */
export async function getCars(filters = {}) {
  if (isMockMode()) {
    await delay(200);
    const cars = loadMockCars().map(normalizeCar);
    return applyCarFilters(cars, filters);
  }

  try {
    const db = getFirestoreDb();
    const snapshot = await getDocs(collection(db, CARS_COLLECTION));
    const cars = snapshot.docs.map((docSnap) => normalizeCar({ id: docSnap.id, ...docSnap.data() }));
    return applyCarFilters(cars, filters);
  } catch (err) {
    throw parseFirebaseError(err, 'تعذر تحميل قائمة السيارات من قاعدة البيانات.');
  }
}

/**
 * جلب تفاصيل سيارة واحدة بالمعرّف من Firestore (getDoc).
 */
export async function getCarById(id) {
  if (isMockMode()) {
    await delay(180);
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

  try {
    const db = getFirestoreDb();
    const docRef = doc(db, CARS_COLLECTION, String(id));
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      throw new ApiError('السيارة المطلوبة غير موجودة أو تم حذفها من المعرض.', {
        status: 404,
        code: 'NOT_FOUND',
      });
    }
    return normalizeCar({ id: docSnap.id, ...docSnap.data() });
  } catch (err) {
    throw parseFirebaseError(err, 'تعذر تحميل تفاصيل السيارة.');
  }
}

/**
 * إضافة سيارة جديدة مباشرة إلى Firestore (addDoc).
 */
export async function createCar(payload) {
  validateCarPayload(payload);
  const docData = prepareCarDocData(payload);

  if (isMockMode()) {
    await delay(250);
    const cars = loadMockCars();
    const newCar = normalizeCar({
      ...docData,
      id: `car-${Date.now()}`,
      createdAt: new Date().toISOString(),
    });
    saveMockCars([newCar, ...cars]);
    return newCar;
  }

  try {
    const db = getFirestoreDb();
    const now = new Date().toISOString();
    const record = {
      ...docData,
      createdAt: now,
      updatedAt: now,
    };
    const ref = await addDoc(collection(db, CARS_COLLECTION), record);
    return normalizeCar({ id: ref.id, ...record });
  } catch (err) {
    throw parseFirebaseError(err, 'تعذر حفظ بيانات السيارة في قاعدة البيانات.');
  }
}

/**
 * تعديل بيانات سيارة مباشرة في Firestore (updateDoc) مع تنظيف الصور المحذوفة من Storage.
 */
export async function updateCar(id, payload) {
  validateCarPayload(payload);
  const docData = prepareCarDocData(payload);

  if (isMockMode()) {
    await delay(250);
    const cars = loadMockCars();
    const idx = cars.findIndex((c) => String(c.id) === String(id));
    if (idx === -1) {
      throw new ApiError('السيارة المراد تعديلها غير موجودة.', { status: 404, code: 'NOT_FOUND' });
    }
    const updatedCar = normalizeCar({ ...cars[idx], ...docData, id });
    cars[idx] = updatedCar;
    saveMockCars(cars);
    return updatedCar;
  }

  try {
    const db = getFirestoreDb();
    const docRef = doc(db, CARS_COLLECTION, String(id));
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      throw new ApiError('السيارة المراد تعديلها غير موجودة.', { status: 404, code: 'NOT_FOUND' });
    }

    const existingImages = Array.isArray(existingSnap.data()?.images) ? existingSnap.data().images : [];
    const removedImages = existingImages.filter((url) => !docData.images.includes(url));

    const updatedRecord = {
      ...docData,
      updatedAt: new Date().toISOString(),
    };
    await updateDoc(docRef, updatedRecord);

    if (removedImages.length > 0) {
      await deleteCarImages(removedImages);
    }

    return normalizeCar({
      id,
      ...existingSnap.data(),
      ...updatedRecord,
    });
  } catch (err) {
    throw parseFirebaseError(err, 'تعذر تحديث بيانات السيارة.');
  }
}

/**
 * تغيير حالة التوفر السريع مباشرة في Firestore (updateDoc).
 */
export async function updateCarStatus(id, availability) {
  if (isMockMode()) {
    await delay(160);
    const cars = loadMockCars();
    const idx = cars.findIndex((c) => String(c.id) === String(id));
    if (idx === -1) {
      throw new ApiError('السيارة غير موجودة.', { status: 404, code: 'NOT_FOUND' });
    }
    cars[idx] = { ...cars[idx], availability };
    saveMockCars(cars);
    return normalizeCar(cars[idx]);
  }

  try {
    const db = getFirestoreDb();
    const docRef = doc(db, CARS_COLLECTION, String(id));
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      throw new ApiError('السيارة غير موجودة.', { status: 404, code: 'NOT_FOUND' });
    }

    await updateDoc(docRef, {
      availability,
      updatedAt: new Date().toISOString(),
    });
    return normalizeCar({ id, ...existingSnap.data(), availability });
  } catch (err) {
    throw parseFirebaseError(err, 'تعذر تحديث حالة السيارة.');
  }
}

/**
 * حذف سيارة من Firestore (deleteDoc) وتنظيف صورها من Firebase Storage.
 */
export async function deleteCar(id) {
  if (isMockMode()) {
    await delay(180);
    const cars = loadMockCars();
    const filtered = cars.filter((c) => String(c.id) !== String(id));
    saveMockCars(filtered);
    return { success: true };
  }

  try {
    const db = getFirestoreDb();
    const docRef = doc(db, CARS_COLLECTION, String(id));
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      throw new ApiError('السيارة المراد حذفها غير موجودة.', { status: 404, code: 'NOT_FOUND' });
    }

    const images = Array.isArray(existingSnap.data()?.images) ? existingSnap.data().images : [];
    await deleteDoc(docRef);

    if (images.length > 0) {
      await deleteCarImages(images);
    }
    return { success: true };
  } catch (err) {
    throw parseFirebaseError(err, 'تعذر حذف السيارة.');
  }
}

/**
 * إحصائيات سريعة للوحة تحكم الأدمن عبر Firestore (getDocs).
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

  try {
    const db = getFirestoreDb();
    const snapshot = await getDocs(collection(db, CARS_COLLECTION));
    const cars = snapshot.docs.map((d) => normalizeCar({ id: d.id, ...d.data() }));
    return {
      total: cars.length,
      available: cars.filter((c) => c.availability === 'available').length,
      reserved: cars.filter((c) => c.availability === 'reserved').length,
      sold: cars.filter((c) => c.availability === 'sold').length,
    };
  } catch (err) {
    throw parseFirebaseError(err, 'تعذر تحميل إحصائيات المعرض.');
  }
}

/**
 * إرسال طلب سيارة خاصة من العميل مباشرة إلى Firestore (addDoc).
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

  const record = {
    customerName: payload.customerName.trim(),
    phone: payload.phone.trim(),
    requestedCar: payload.requestedCar.trim(),
    budget: payload.budget.trim(),
    notes: (payload.notes || '').trim(),
    status: 'جديد',
    createdAt: new Date().toISOString(),
  };

  if (isMockMode()) {
    await delay(300);
    const list = loadMockRequests();
    const item = { id: `req-${Date.now()}`, ...record };
    saveMockRequests([item, ...list]);
    return item;
  }

  try {
    const db = getFirestoreDb();
    const ref = await addDoc(collection(db, REQUESTS_COLLECTION), record);
    return normalizeRequest({ id: ref.id, ...record });
  } catch (err) {
    throw parseFirebaseError(err, 'تعذر إرسال الطلب إلى قاعدة البيانات.');
  }
}

/**
 * جلب طلبات السيارات الخاصة من Firestore (getDocs).
 */
export async function getSpecialRequests() {
  if (isMockMode()) {
    await delay(180);
    return loadMockRequests();
  }

  try {
    const db = getFirestoreDb();
    const snapshot = await getDocs(collection(db, REQUESTS_COLLECTION));
    const list = snapshot.docs.map((d) => normalizeRequest({ id: d.id, ...d.data() }));
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  } catch (err) {
    throw parseFirebaseError(err, 'تعذر تحميل طلبات السيارات الخاصة.');
  }
}

/**
 * تحديث حالة طلب سيارة خاصة في Firestore (updateDoc).
 */
export async function updateSpecialRequestStatus(id, status) {
  if (isMockMode()) {
    await delay(150);
    const list = loadMockRequests();
    const updated = list.map((item) => (item.id === id ? { ...item, status } : item));
    saveMockRequests(updated);
    return updated.find((item) => item.id === id);
  }

  try {
    const db = getFirestoreDb();
    const docRef = doc(db, REQUESTS_COLLECTION, String(id));
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      throw new ApiError('طلب السيارة غير موجود.', { status: 404, code: 'NOT_FOUND' });
    }
    await updateDoc(docRef, {
      status,
      updatedAt: new Date().toISOString(),
    });
    return normalizeRequest({ id, ...existingSnap.data(), status });
  } catch (err) {
    throw parseFirebaseError(err, 'تعذر تحديث حالة الطلب.');
  }
}
