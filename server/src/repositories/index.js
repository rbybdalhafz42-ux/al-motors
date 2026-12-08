import { ENV } from '../config/env.js';
import { FirebaseCarRepository } from './firebase/FirebaseCarRepository.js';
import { FirebaseRequestRepository } from './firebase/FirebaseRequestRepository.js';
import { FirebaseStorageRepository } from './firebase/FirebaseStorageRepository.js';
import { LocalStorageRepository } from './local/LocalStorageRepository.js';
import { MemoryCarRepository } from './memory/MemoryCarRepository.js';
import { MemoryRequestRepository } from './memory/MemoryRequestRepository.js';

let cachedRepositories = null;

/**
 * مصنع المستودعات (Repository Factory):
 * التبديل من Firebase إلى PostgreSQL/MongoDB أو S3/VPS يتم هنا فقط
 * عبر متغيرات البيئة دون لمس الـ Services أو Controllers أو Routes.
 */
export function getRepositories() {
  if (cachedRepositories) return cachedRepositories;

  const carRepo =
    ENV.DB_PROVIDER === 'firebase' ? new FirebaseCarRepository() : new MemoryCarRepository();

  const requestRepo =
    ENV.DB_PROVIDER === 'firebase' ? new FirebaseRequestRepository() : new MemoryRequestRepository();

  const storageRepo =
    ENV.STORAGE_PROVIDER === 'firebase'
      ? new FirebaseStorageRepository()
      : new LocalStorageRepository();

  cachedRepositories = { carRepo, requestRepo, storageRepo };
  return cachedRepositories;
}
