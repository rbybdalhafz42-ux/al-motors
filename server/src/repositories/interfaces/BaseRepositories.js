/**
 * واجهة مستودع السيارات (Contract) — أي قاعدة بيانات مستقبلية (PostgreSQL / MongoDB / MySQL)
 * يجب أن تنفذ نفس الدوال دون أي تعديل في طبقة Services أو Controllers.
 */
export class CarRepositoryInterface {
  async findAll(_query) {
    throw new Error('Not implemented: findAll');
  }
  async findById(_id) {
    throw new Error('Not implemented: findById');
  }
  async create(_carData) {
    throw new Error('Not implemented: create');
  }
  async update(_id, _carData) {
    throw new Error('Not implemented: update');
  }
  async updateStatus(_id, _availability) {
    throw new Error('Not implemented: updateStatus');
  }
  async delete(_id) {
    throw new Error('Not implemented: delete');
  }
  async getStats() {
    throw new Error('Not implemented: getStats');
  }
}

/**
 * واجهة مستودع طلبات السيارات الخاصة.
 */
export class RequestRepositoryInterface {
  async findAll() {
    throw new Error('Not implemented: findAll');
  }
  async findById(_id) {
    throw new Error('Not implemented: findById');
  }
  async create(_requestData) {
    throw new Error('Not implemented: create');
  }
  async updateStatus(_id, _status) {
    throw new Error('Not implemented: updateStatus');
  }
}

/**
 * واجهة مستودع التخزين (Firebase Storage / AWS S3 / VPS Local Disk).
 */
export class StorageRepositoryInterface {
  async uploadFile(_params) {
    throw new Error('Not implemented: uploadFile');
  }
  async deleteFile(_pathOrUrl) {
    throw new Error('Not implemented: deleteFile');
  }
}
