import { getFirestoreDb } from '../../config/firebase.js';
import { RequestRepositoryInterface } from '../interfaces/BaseRepositories.js';

const COLLECTION = 'special_requests';

function mapDoc(doc) {
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

export class FirebaseRequestRepository extends RequestRepositoryInterface {
  constructor() {
    super();
    this.collection = () => getFirestoreDb().collection(COLLECTION);
  }

  async findAll() {
    const snapshot = await this.collection().orderBy('createdAt', 'desc').get();
    return snapshot.docs.map(mapDoc);
  }

  async findById(id) {
    const doc = await this.collection().doc(String(id)).get();
    return mapDoc(doc);
  }

  async create(requestData) {
    const now = new Date().toISOString();
    const ref = await this.collection().add({
      ...requestData,
      status: requestData.status || 'جديد',
      createdAt: now,
      updatedAt: now,
    });
    const created = await ref.get();
    return mapDoc(created);
  }

  async updateStatus(id, status) {
    const docRef = this.collection().doc(String(id));
    const existing = await docRef.get();
    if (!existing.exists) return null;

    await docRef.update({ status, updatedAt: new Date().toISOString() });
    const updated = await docRef.get();
    return mapDoc(updated);
  }
}
