import { v4 as uuidv4 } from 'uuid';
import { ENV } from '../../config/env.js';
import { getFirebaseBucket } from '../../config/firebase.js';
import { StorageRepositoryInterface } from '../interfaces/BaseRepositories.js';

export class FirebaseStorageRepository extends StorageRepositoryInterface {
  constructor() {
    super();
    this.bucket = () => getFirebaseBucket();
  }

  /**
   * رفع Buffer إلى Firebase Storage وإرجاع رابط عام يعمل سواء مع ACL أو Uniform Bucket-Level Access.
   */
  async uploadFile({ buffer, storagePath, mimeType }) {
    const bucket = this.bucket();
    const fileRef = bucket.file(storagePath);
    const downloadToken = uuidv4();

    await fileRef.save(buffer, {
      resumable: false,
      metadata: {
        contentType: mimeType,
        cacheControl: 'public, max-age=31536000',
        metadata: {
          firebaseStorageDownloadTokens: downloadToken,
        },
      },
    });

    try {
      await fileRef.makePublic();
      const encodedPath = storagePath
        .split('/')
        .map((seg) => encodeURIComponent(seg))
        .join('/');
      return {
        url: `https://storage.googleapis.com/${ENV.FIREBASE_STORAGE_BUCKET}/${encodedPath}`,
        path: storagePath,
      };
    } catch {
      // في حال تفعيل Uniform Bucket-Level Access في Firebase، نستخدم رابط التوكن القياسي لـ Firebase Storage
      const encodedFullPath = encodeURIComponent(storagePath);
      return {
        url: `https://firebasestorage.googleapis.com/v0/b/${ENV.FIREBASE_STORAGE_BUCKET}/o/${encodedFullPath}?alt=media&token=${downloadToken}`,
        path: storagePath,
      };
    }
  }

  /**
   * استخراج مسار التخزين من الرابط العام أو المسار المباشر وحذفه بأمان.
   */
  extractStoragePath(pathOrUrl) {
    if (!pathOrUrl || typeof pathOrUrl !== 'string') return null;

    const bucketPrefix = `https://storage.googleapis.com/${ENV.FIREBASE_STORAGE_BUCKET}/`;
    if (pathOrUrl.startsWith(bucketPrefix)) {
      return decodeURIComponent(pathOrUrl.slice(bucketPrefix.length).split('?')[0]);
    }

    // صيغة firebasestorage.googleapis.com/v0/b/<bucket>/o/<encodedPath>?alt=media
    const altMatch = pathOrUrl.match(/\/o\/([^?]+)/);
    if (altMatch && altMatch[1]) {
      return decodeURIComponent(altMatch[1]);
    }

    if (!pathOrUrl.startsWith('http://') && !pathOrUrl.startsWith('https://') && !pathOrUrl.startsWith('/images/')) {
      return pathOrUrl;
    }

    return null;
  }

  async deleteFile(pathOrUrl) {
    const storagePath = this.extractStoragePath(pathOrUrl);
    if (!storagePath) return false;

    const bucket = this.bucket();
    await bucket.file(storagePath).delete({ ignoreNotFound: true });
    return true;
  }
}
