import { getFirestoreDb } from '../../config/firebase.js';
import { CarRepositoryInterface } from '../interfaces/BaseRepositories.js';
import { applyCarFiltersAndPagination, computeCarStats } from '../carFilterHelper.js';

const COLLECTION = 'cars';

function mapDoc(doc) {
  if (!doc.exists) return null;
  const data = doc.data();
  return {
    id: doc.id,
    ...data,
  };
}

export class FirebaseCarRepository extends CarRepositoryInterface {
  constructor() {
    super();
    this.collection = () => getFirestoreDb().collection(COLLECTION);
  }

  async findAll(query = {}) {
    const snapshot = await this.collection().orderBy('createdAt', 'desc').get();
    const docs = snapshot.docs.map(mapDoc);
    return applyCarFiltersAndPagination(docs, query);
  }

  async findById(id) {
    const doc = await this.collection().doc(String(id)).get();
    return mapDoc(doc);
  }

  async create(carData) {
    const now = new Date().toISOString();
    const payload = {
      ...carData,
      createdAt: carData.createdAt || now,
      updatedAt: now,
    };
    const ref = await this.collection().add(payload);
    const created = await ref.get();
    return mapDoc(created);
  }

  async update(id, carData) {
    const docRef = this.collection().doc(String(id));
    const existing = await docRef.get();
    if (!existing.exists) return null;

    const payload = {
      ...carData,
      updatedAt: new Date().toISOString(),
    };
    await docRef.update(payload);
    const updated = await docRef.get();
    return mapDoc(updated);
  }

  async updateStatus(id, availability) {
    const docRef = this.collection().doc(String(id));
    const existing = await docRef.get();
    if (!existing.exists) return null;

    await docRef.update({
      availability,
      updatedAt: new Date().toISOString(),
    });
    const updated = await docRef.get();
    return mapDoc(updated);
  }

  async delete(id) {
    const docRef = this.collection().doc(String(id));
    const existing = await docRef.get();
    if (!existing.exists) return null;

    const deletedData = mapDoc(existing);
    await docRef.delete();
    return deletedData;
  }

  async getStats() {
    const snapshot = await this.collection().select('availability').get();
    const docs = snapshot.docs.map((d) => d.data());
    return computeCarStats(docs);
  }
}
