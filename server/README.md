# الخادم الخلفي لمعرض الراشد موتورز (Node.js + Express + Firebase / VPS)

يقع الباك إند داخل مجلد `server/` ضمن نفس المشروع ليكون متكاملاً مع الواجهة الأمامية ومبنيّاً بمعمارية طبقية نظيفة (**Clean / Layered Architecture**):

```text
server/
├── src/
│   ├── config/          # قراءة متغيرات البيئة (env.js) وتهيئة Firebase Admin SDK
│   ├── middlewares/     # auth, validate (Zod), upload (Multer), rateLimiters, errorHandler
│   ├── validators/      # مخططات Zod للسيارات، الفلترة، الطلبات، والمصادقة
│   ├── repositories/    # طبقة البيانات والتخزين القابلة للتبديل (Firebase / Memory / Local / VPS)
│   ├── services/        # منطق العمل وحذف الصور اليتيمة تلقائياً من Storage
│   ├── controllers/     # استقبال الطلبات وتوحيد الاستجابات
│   ├── routes/          # تعريف المسارات (mounted على /api و /api/v1)
│   ├── utils/           # AppError, asyncHandler
│   ├── app.js           # إعداد Express, Helmet, CORS, Rate Limiters
│   └── server.js        # نقطة التشغيل والإغلاق الآمن
└── tests/               # اختبارات تكامل شاملة عبر node:test
```

---

## 1. التشغيل المحلي (Local Development)

1. تثبيت الحزم:
   ```bash
   cd server
   npm install
   ```
2. نسخ ملف البيئة:
   ```bash
   cp .env.example .env
   ```
3. للتجربة المحلية السريعة بدون مفاتيح Firebase، اضبط في `server/.env`:
   ```env
   DB_PROVIDER=memory
   STORAGE_PROVIDER=local
   ```
4. تشغيل السيرفر:
   ```bash
   npm run dev
   ```
   ولتشغيل الاختبارات الآلية:
   ```bash
   npm test
   ```
5. لربط الواجهة الأمامية بالباك إند المحلي، عدّل في ملف `.env` الرئيسي للموقع:
   ```env
   VITE_DATA_PROVIDER=firebase-express
   VITE_API_BASE_URL=http://localhost:5000/api/v1
   ```

---

## 2. النشر المبدئي على بيئة مجانية متوافقة مع Firebase

1. **إعداد Firebase (الخطة المجانية Spark / أو Blaze مع حد مجاني شهري كبير):**
   - أنشئ مشروعاً في Firebase Console وفعّل **Cloud Firestore** و **Firebase Storage**.
   - من `Project Settings -> Service Accounts` اضغط **Generate new private key** لتحصل على ملف JSON.
   - في **Firestore Rules**، يمكنك إغلاق الوصول العام المباشر لأن Express يتعامل عبر Admin SDK فقط.
2. **رفع الباك إند مجاناً (Render / Railway / Koyeb / Fly.io):**
   - اختر مجلد الجذر `server` وحدد أمر البناء `npm install` وأمر التشغيل `npm start`.
   - أضف متغيرات البيئة التالية في لوحة الاستضافة:
     - `NODE_ENV=production`
     - `DB_PROVIDER=firebase`
     - `STORAGE_PROVIDER=firebase`
     - `FIREBASE_STORAGE_BUCKET=<your-project>.firebasestorage.app`
     - `FIREBASE_SERVICE_ACCOUNT_JSON=<محتوى ملف JSON في سطر واحد>`
     - `JWT_SECRET=<مفتاح عشوائي طويل>`
     - `ADMIN_PASSWORD_HASH=<تجزئة bcrypt لكلمة المرور>`
     - `CORS_ORIGINS=https://your-frontend-domain.com`

---

## 3. الانتقال لاحقاً إلى سيرفر خاص (VPS) وقاعدة بيانات مستقلة

بفضل فصل طبقة `repositories/` خلف واجهات واضحة (`CarRepositoryInterface`, `RequestRepositoryInterface`, `StorageRepositoryInterface`):
1. **قاعدة البيانات:** أضف محوّلاً جديداً (مثلاً `src/repositories/postgres/PostgresCarRepository.js` أو `MongoCarRepository.js`) ينفذ نفس الدوال (`findAll`, `findById`, `create`, `update`, `updateStatus`, `delete`, `getStats`) وسجّله في `src/repositories/index.js` دون تعديل أي Controller أو Route أو مكون في الواجهة الأمامية.
2. **تخزين الصور:** يمكنك استخدام `STORAGE_PROVIDER=local` مباشرة لحفظ الصور على قرص الـ VPS في مجلد `uploads/` وخدمتها عبر Nginx، أو إضافة `S3StorageRepository` متوافق مع AWS S3 / Cloudflare R2.
3. **التشغيل على VPS:** شغّل السيرفر عبر `PM2` خلف `Nginx` كـ Reverse Proxy مع شهادة SSL مجانية عبر Certbot.
