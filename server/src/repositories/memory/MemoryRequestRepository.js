import { RequestRepositoryInterface } from '../interfaces/BaseRepositories.js';

const SEED_REQUESTS = [
  {
    id: 'req-1',
    customerName: 'كريم محمود',
    phone: '01098765432',
    requestedCar: 'هيونداي توسان 2024 فئة أعلى - لون أسود أو رمادي',
    budget: '2,200,000 ج.م',
    notes: 'يفضل عداد أقل من 25 ألف كم وفابريكا بالكامل.',
    status: 'جديد',
    createdAt: '2026-12-03T18:10:00Z',
    updatedAt: '2026-12-03T18:10:00Z',
  },
];

export class MemoryRequestRepository extends RequestRepositoryInterface {
  constructor() {
    super();
    this.requests = SEED_REQUESTS.map((r) => ({ ...r }));
  }

  async findAll() {
    return [...this.requests].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async findById(id) {
    return this.requests.find((r) => String(r.id) === String(id)) || null;
  }

  async create(requestData) {
    const now = new Date().toISOString();
    const item = {
      ...requestData,
      id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      status: requestData.status || 'جديد',
      createdAt: now,
      updatedAt: now,
    };
    this.requests.unshift(item);
    return item;
  }

  async updateStatus(id, status) {
    const idx = this.requests.findIndex((r) => String(r.id) === String(id));
    if (idx === -1) return null;
    this.requests[idx] = {
      ...this.requests[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    return this.requests[idx];
  }
}
