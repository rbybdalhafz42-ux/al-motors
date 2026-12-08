import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENV } from '../../config/env.js';
import { StorageRepositoryInterface } from '../interfaces/BaseRepositories.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const LOCAL_UPLOADS_ROOT = path.resolve(__dirname, '../../../uploads');

export class LocalStorageRepository extends StorageRepositoryInterface {
  async uploadFile({ buffer, storagePath }) {
    const cleanRelPath = storagePath.replace(/^\/+/, '');
    const fullPath = path.resolve(LOCAL_UPLOADS_ROOT, cleanRelPath);

    // حماية ضد Path Traversal
    if (!fullPath.startsWith(LOCAL_UPLOADS_ROOT)) {
      throw new Error('Invalid storage path');
    }

    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);

    const urlPath = cleanRelPath.split(path.sep).join('/');
    return {
      url: `${ENV.APP_BASE_URL}/uploads/${urlPath}`,
      path: urlPath,
    };
  }

  extractStoragePath(pathOrUrl) {
    if (!pathOrUrl || typeof pathOrUrl !== 'string') return null;

    const uploadsMarker = '/uploads/';
    const idx = pathOrUrl.indexOf(uploadsMarker);
    if (idx !== -1) {
      return pathOrUrl.slice(idx + uploadsMarker.length).split('?')[0];
    }

    if (!pathOrUrl.startsWith('http://') && !pathOrUrl.startsWith('https://') && !pathOrUrl.startsWith('/images/')) {
      return pathOrUrl.replace(/^\/+/, '');
    }

    return null;
  }

  async deleteFile(pathOrUrl) {
    const relPath = this.extractStoragePath(pathOrUrl);
    if (!relPath) return false;

    const fullPath = path.resolve(LOCAL_UPLOADS_ROOT, relPath);
    if (!fullPath.startsWith(LOCAL_UPLOADS_ROOT)) return false;

    try {
      await fs.unlink(fullPath);
      return true;
    } catch (err) {
      if (err.code === 'ENOENT') return false;
      throw err;
    }
  }
}
