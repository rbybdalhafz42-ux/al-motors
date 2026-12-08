import { CarRepositoryInterface } from '../interfaces/BaseRepositories.js';
import { applyCarFiltersAndPagination, computeCarStats } from '../carFilterHelper.js';

const SEED_CARS = [
  {
    id: 'car-101',
    name: 'مرسيدس بنز E300 AMG Line',
    brand: 'مرسيدس',
    model: 'E300',
    year: 2024,
    price: 4850000,
    mileage: 12000,
    engineCapacity: '2000 سي سي تيربو (258 حصان)',
    transmission: 'أوتوماتيك',
    fuelType: 'بنزين',
    color: 'أسود أوبسيديان',
    condition: 'مستعمل',
    availability: 'available',
    images: ['/images/car-mercedes-e300.jpg', '/images/hero-showroom.jpg'],
    description: 'سيارة مرسيدس E300 AMG بحالة الزيرو، صيانات توكيل منتظمة بالفواتير، فحص فني شامل 120 نقطة معتمد من المعرض.',
    features: ['فابريكا بالكامل', 'صيانة توكيل', 'سقف بانوراما', 'كاميرا 360', 'ضمان المعرض'],
    createdAt: '2026-12-03T10:00:00Z',
    updatedAt: '2026-12-03T10:00:00Z',
  },
  {
    id: 'car-102',
    name: 'بي إم دبليو X5 xDrive40i M-Sport',
    brand: 'بي إم دبليو',
    model: 'X5',
    year: 2025,
    price: 6200000,
    mileage: 0,
    engineCapacity: '3000 سي سي تيربو (375 حصان)',
    transmission: 'أوتوماتيك',
    fuelType: 'بنزين',
    color: 'أبيض لؤلؤي',
    condition: 'جديد',
    availability: 'available',
    images: ['/images/car-bmw-x5.jpg', '/images/hero-showroom.jpg'],
    description: 'بي إم دبليو X5 الفئة الرياضية M-Sport موديل 2025 زيرو بأوراق جمركية كاملة وجاهزة للترخيص الفوري.',
    features: ['زيرو لم ترخص', 'باقة M-Sport', 'دفع رباعي', 'تعليق هوائي'],
    createdAt: '2026-12-04T09:30:00Z',
    updatedAt: '2026-12-04T09:30:00Z',
  },
  {
    id: 'car-103',
    name: 'رينج روفر فيلار R-Dynamic SE',
    brand: 'رينج روفر',
    model: 'Velar',
    year: 2023,
    price: 5400000,
    mileage: 24500,
    engineCapacity: '2000 سي سي تيربو',
    transmission: 'أوتوماتيك',
    fuelType: 'بنزين',
    color: 'برونزي ميتاليك',
    condition: 'مستعمل',
    availability: 'reserved',
    images: ['/images/car-range-rover.jpg'],
    description: 'رينج روفر فيلار R-Dynamic بحالة ممتازة وفحص شاسيه ومحرك بنسبة 98%.',
    features: ['فابريكا بالكامل', 'سقف بانوراما', 'نظام ملاحة'],
    createdAt: '2026-12-01T14:20:00Z',
    updatedAt: '2026-12-01T14:20:00Z',
  },
  {
    id: 'car-104',
    name: 'كيا سبورتاج GT-Line',
    brand: 'كيا',
    model: 'Sportage',
    year: 2024,
    price: 2150000,
    mileage: 18500,
    engineCapacity: '1600 سي سي تيربو',
    transmission: 'أوتوماتيك',
    fuelType: 'بنزين',
    color: 'رمادي داكن ميتاليك',
    condition: 'مستعمل',
    availability: 'available',
    images: ['/images/car-kia-sportage.jpg'],
    description: 'كيا سبورتاج أعلى فئة GT-Line موديل 2024 بحالة المصنع تماماً.',
    features: ['أعلى فئة', 'فابريكا بالكامل', 'رادار أمامي'],
    createdAt: '2026-12-02T16:45:00Z',
    updatedAt: '2026-12-02T16:45:00Z',
  },
  {
    id: 'car-105',
    name: 'تويوتا كامري هايبرد GLE',
    brand: 'تويوتا',
    model: 'Camry',
    year: 2024,
    price: 2450000,
    mileage: 0,
    engineCapacity: '2500 سي سي هايبرد',
    transmission: 'أوتوماتيك',
    fuelType: 'هايبرد',
    color: 'فضي ميتاليك',
    condition: 'جديد',
    availability: 'available',
    images: ['/images/car-toyota-camry.jpg'],
    description: 'تويوتا كامري هايبرد اقتصادية وعملية بأعلى مستويات الاعتمادية.',
    features: ['زيرو', 'اقتصادية في الوقود', 'نظام أمان Toyota Safety'],
    createdAt: '2026-11-30T11:15:00Z',
    updatedAt: '2026-11-30T11:15:00Z',
  },
  {
    id: 'car-106',
    name: 'تويوتا كورولا Active Plus',
    brand: 'تويوتا',
    model: 'Corolla',
    year: 2022,
    price: 1320000,
    mileage: 46000,
    engineCapacity: '1600 سي سي',
    transmission: 'مانيوال',
    fuelType: 'بنزين',
    color: 'فضي',
    condition: 'مستعمل',
    availability: 'available',
    images: ['/images/car-toyota-camry.jpg'],
    description: 'تويوتا كورولا موديل 2022 ناقل حركة مانيوال بحالة ممتازة.',
    features: ['اقتصادية', 'رخصة سارية', 'فحص كامل'],
    createdAt: '2026-11-28T09:00:00Z',
    updatedAt: '2026-11-28T09:00:00Z',
  },
  {
    id: 'car-107',
    name: 'مرسيدس بنز C200 Avantgarde',
    brand: 'مرسيدس',
    model: 'C200',
    year: 2023,
    price: 3550000,
    mileage: 21000,
    engineCapacity: '1500 سي سي تيربو',
    transmission: 'أوتوماتيك',
    fuelType: 'بنزين',
    color: 'أسود',
    condition: 'مستعمل',
    availability: 'sold',
    images: ['/images/car-mercedes-e300.jpg'],
    description: 'تم البيع بحمد الله بعد اجتياز الفحص الفني الشامل.',
    features: ['تم البيع خلال 48 ساعة', 'فحص معتمد'],
    createdAt: '2026-11-20T12:00:00Z',
    updatedAt: '2026-11-20T12:00:00Z',
  },
  {
    id: 'car-108',
    name: 'شيفروليه جامبو NPR موديل 2027',
    brand: 'شيفروليه',
    model: 'جامبو 2027',
    year: 2027,
    price: 1650000,
    mileage: 0,
    engineCapacity: '4300 سي سي ديزل',
    transmission: 'مانيوال',
    fuelType: 'ديزل',
    color: 'أبيض',
    availableColors: ['أبيض', 'فضي'],
    condition: 'جديد',
    availability: 'available',
    images: ['/images/hero-showroom.jpg'],
    description: 'شيفروليه جامبو موديل 2027 زيرو بالكامل — استلام فوري من معرض الأشرم لتجارة السيارات بالرياض، كفر الشيخ.',
    features: ['زيرو', 'استلام فوري', 'أوراق جاهزة'],
    createdAt: '2026-12-04T20:00:00Z',
    updatedAt: '2026-12-04T20:00:00Z',
  },
  {
    id: 'car-109',
    name: 'شيفروليه دبابة موديل 2027',
    brand: 'شيفروليه',
    model: 'شيفروليه 2027',
    year: 2027,
    price: 1180000,
    mileage: 0,
    engineCapacity: '2500 سي سي ديزل تيربو',
    transmission: 'مانيوال',
    fuelType: 'ديزل',
    color: 'أبيض',
    availableColors: ['أبيض', 'فضي'],
    condition: 'جديد',
    availability: 'available',
    images: ['/images/car-toyota-camry.jpg'],
    description: 'شيفروليه موديل 2027 زيرو بحالة المصنع، متاحة للمعاينة على مدار 24 ساعة في شارع الشهيد عبد المنعم رياض، الرياض، كفر الشيخ.',
    features: ['زيرو لم ترخص', 'أوراق سليمة', 'تسليم فوري'],
    createdAt: '2026-12-04T19:00:00Z',
    updatedAt: '2026-12-04T19:00:00Z',
  },
  {
    id: 'car-110',
    name: 'RBC موديل 2025 كسر زيرو',
    brand: 'RBC',
    model: 'RBC 25',
    year: 2025,
    price: 980000,
    mileage: 4500,
    engineCapacity: '1600 سي سي',
    transmission: 'أوتوماتيك',
    fuelType: 'بنزين',
    color: 'رمادي ميتاليك',
    availableColors: ['رمادي ميتاليك', 'أسود', 'أبيض'],
    condition: 'مستعمل',
    availability: 'available',
    images: ['/images/car-kia-sportage.jpg'],
    description: 'RBC موديل 2025 كسر زيرو عداد 4,500 كم فقط، فابريكا بالكامل وجاهزة لنقل الملكية فوراً.',
    features: ['كسر زيرو', 'فابريكا بالكامل', 'أوراق مضمونة'],
    createdAt: '2026-12-04T18:00:00Z',
    updatedAt: '2026-12-04T18:00:00Z',
  },
];

export class MemoryCarRepository extends CarRepositoryInterface {
  constructor() {
    super();
    this.cars = SEED_CARS.map((c) => ({ ...c, images: [...c.images], features: [...c.features] }));
  }

  async findAll(query = {}) {
    return applyCarFiltersAndPagination(this.cars, query);
  }

  async findById(id) {
    return this.cars.find((c) => String(c.id) === String(id)) || null;
  }

  async create(carData) {
    const now = new Date().toISOString();
    const newCar = {
      ...carData,
      id: `car-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
    };
    this.cars.unshift(newCar);
    return newCar;
  }

  async update(id, carData) {
    const idx = this.cars.findIndex((c) => String(c.id) === String(id));
    if (idx === -1) return null;

    const updated = {
      ...this.cars[idx],
      ...carData,
      id: this.cars[idx].id,
      updatedAt: new Date().toISOString(),
    };
    this.cars[idx] = updated;
    return updated;
  }

  async updateStatus(id, availability) {
    const idx = this.cars.findIndex((c) => String(c.id) === String(id));
    if (idx === -1) return null;

    this.cars[idx] = {
      ...this.cars[idx],
      availability,
      updatedAt: new Date().toISOString(),
    };
    return this.cars[idx];
  }

  async delete(id) {
    const idx = this.cars.findIndex((c) => String(c.id) === String(id));
    if (idx === -1) return null;
    const [removed] = this.cars.splice(idx, 1);
    return removed;
  }

  async getStats() {
    return computeCarStats(this.cars);
  }
}
