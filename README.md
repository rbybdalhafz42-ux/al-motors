# الأشرم لتجارة السيارات — واجهة المعرض السحابية (Serverless: React + Vite + Tailwind + Firebase)

واجهة عربية متكاملة (`RTL`) ومتجاوبة بالكامل مع دعم الوضع الليلي والنهاري، تعمل بشكل **Serverless** كامل عبر الاتصال المباشر بـ **Firebase Web SDK** (`Auth` + `Firestore` + `Storage`) دون الحاجة إلى أي سيرفر خلفي أو `localhost:5000`.

## التشغيل المحلي
```bash
npm install
npm run dev
```

## الإعداد والربط المباشر مع Firebase (Vercel / محلياً)
1. من **Firebase Console**:
   - أنشئ تطبيق ويب (Web App) وانسخ إعدادات `firebaseConfig`.
   - فعّل **Authentication** (طريقة Email/Password) وأضف حساب المسؤول.
   - فعّل **Cloud Firestore** و **Firebase Storage**.
2. في ملف `.env` (أو في **Environment Variables** على Vercel):
   ```env
   VITE_DATA_PROVIDER=firebase
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
3. وللتجربة السريعة بدون مفاتيح Firebase يمكنك ضبط `VITE_DATA_PROVIDER=mock`.

## قواعد الأمان المقترحة في Firebase
- **Firestore Rules** (القراءة عامة للسيارات، الكتابة للمسؤول المسجل فقط، وإرسال الطلبات متاح للجميع):
  ```javascript
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /cars/{carId} {
        allow read: if true;
        allow write: if request.auth != null;
      }
      match /special_requests/{reqId} {
        allow create: if true;
        allow read, update, delete: if request.auth != null;
      }
    }
  }
  ```
- **Firebase Storage Rules** (عرض الصور متاح للجميع، والرفع/الحذف للمسؤول فقط):
  ```javascript
  rules_version = '2';
  service firebase.storage {
    match /b/{bucket}/o {
      match /cars/{allPaths=**} {
        allow read: if true;
        allow write: if request.auth != null
                     && request.resource.size < 5 * 1024 * 1024
                     && request.resource.contentType.matches('image/(jpeg|png|webp)');
      }
    }
  }
  ```
