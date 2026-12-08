# الراشد موتورز — واجهة معرض سيارات حديثة (React + Vite + Tailwind CSS)

واجهة عربية متكاملة (`RTL`) ومتجاوبة بالكامل مع دعم الوضع الليلي والنهاري (`Dark / Light Mode`) وطبقة خدمات معزولة تدعم العمل الفوري أو الربط مع **Node.js + Express + Firebase** أو أي **VPS REST API** عبر متغيرات البيئة (`.env`).

## التشغيل المحلي
```bash
npm install
npm run dev
```

## التحول من وضع التجربة (Mock) إلى الباك إند الحقيقي
في ملف `.env`:
```env
VITE_DATA_PROVIDER=firebase-express # أو vps
VITE_API_BASE_URL=https://api.yourdomain.com/api/v1
VITE_MAX_IMAGE_SIZE_MB=5
VITE_MAX_IMAGES_PER_CAR=10
VITE_ALLOWED_IMAGE_TYPES=image/jpeg,image/png,image/webp
```

## نقاط النهاية المتوقعة في الباك إند (API Contract)
- `POST /auth/login` -> `{ token, user }`
- `GET /auth/me` -> `{ user }`
- `GET /cars` (يدعم `search, status, brand, priceRange, year, transmission, sort`)
- `GET /cars/stats` -> `{ total, available, reserved, sold }`
- `GET /cars/:id`
- `POST /cars` (محمي بـ Bearer Token)
- `PUT /cars/:id` (محمي)
- `PATCH /cars/:id/status` -> `{ availability }` (محمي)
- `DELETE /cars/:id` (محمي)
- `POST /upload/cars` (`multipart/form-data` بحقل `images`) -> `{ urls: [...] }` (محمي)
- `POST /special-requests`
- `GET /special-requests` (محمي)
- `PATCH /special-requests/:id` (محمي)

## بيانات دخول لوحة التحكم في وضع التجربة (Mock Mode)
- المسار: `/admin/login`
- البريد الإلكتروني: `admin@alrashid-motors.com`
- كلمة المرور: `Admin@2026`
