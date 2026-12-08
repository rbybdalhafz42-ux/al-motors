# الأشرم لتجارة السيارات — واجهة المعرض السحابية (Serverless: React + Vite + Firebase + Cloudinary)

واجهة عربية متكاملة (`RTL`) ومتجاوبة بالكامل مع دعم الوضع الليلي والنهاري، تعمل بشكل **Serverless** كامل عبر الاتصال المباشر بـ **Firebase Web SDK** (`Auth` + `Firestore`) ورفع الصور مباشرة إلى **Cloudinary** (`Unsigned Upload Preset`) دون الحاجة إلى أي سيرفر خلفي.

## التشغيل المحلي
```bash
npm install
npm run dev
```

## الإعداد والربط السحابي (Vercel / محلياً)
1. من **Firebase Console**:
   - أنشئ تطبيق ويب (Web App) وانسخ إعدادات `firebaseConfig`.
   - فعّل **Authentication** (طريقة Email/Password) وأضف حساب المسؤول.
   - فعّل **Cloud Firestore**.
2. من **Cloudinary**:
   - استخدم `Cloud Name` و`Unsigned Upload Preset` لرفع صور السيارات وحفظ روابط `secure_url` في Firestore.
3. في ملف `.env` (أو في **Environment Variables** على Vercel):
   ```env
   VITE_DATA_PROVIDER=firebase
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   VITE_CLOUDINARY_CLOUD_NAME=x7o6tcxr
   VITE_CLOUDINARY_UPLOAD_PRESET=al_motors_cars
   ```
4. وللتجربة السريعة بدون مفاتيح Firebase يمكنك ضبط `VITE_DATA_PROVIDER=mock`.

## قواعد الأمان المقترحة في Firestore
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
