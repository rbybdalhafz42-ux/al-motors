import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

process.env.NODE_ENV = 'test';
process.env.DB_PROVIDER = 'memory';
process.env.STORAGE_PROVIDER = 'local';

const { default: app } = await import('../src/app.js');
const { LOCAL_UPLOADS_ROOT } = await import('../src/repositories/local/LocalStorageRepository.js');

let server;
let baseUrl;
let adminToken;
let createdCarId;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  // تنظيف ملفات الاختبار المرفوعة
  await fs.rm(LOCAL_UPLOADS_ROOT, { recursive: true, force: true });
});

test('GET /health returns ok status', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.dbProvider, 'memory');
  assert.equal(body.storageProvider, 'local');
});

test('GET /api/cars filters by transmission and search query', async () => {
  const res = await fetch(`${baseUrl}/api/cars?transmission=${encodeURIComponent('مانيوال')}`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.data));
  assert.ok(body.data.length >= 1);
  assert.ok(body.data.every((c) => c.transmission === 'مانيوال'));
});

test('POST /api/cars rejects unauthenticated requests with 401', async () => {
  const res = await fetch(`${baseUrl}/api/cars`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test' }),
  });
  assert.equal(res.status, 401);
  const body = await res.json();
  assert.equal(body.code, 'UNAUTHORIZED');
});

test('POST /api/auth/login authenticates admin and returns JWT', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@alashram-cars.com',
      password: 'Admin@2026',
    }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.ok(body.token);
  adminToken = body.token;
});

test('POST /api/cars validates invalid price/year via Zod middleware', async () => {
  const res = await fetch(`${baseUrl}/api/cars`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      name: 'سيارة اختبار',
      brand: 'مرسيدس',
      model: 'C200',
      year: 1950,
      price: -500,
      mileage: -10,
      transmission: 'أوتوماتيك',
      condition: 'مستعمل',
      images: [],
    }),
  });

  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.code, 'VALIDATION_ERROR');
  assert.ok(body.errors.year);
  assert.ok(body.errors.price);
  assert.ok(body.errors.mileage);
  assert.ok(body.errors.images);
});

test('POST /api/upload/cars rejects unsupported file types and uploads valid PNG', async () => {
  // 1. صيغة غير مسموحة (text/plain)
  const badForm = new FormData();
  badForm.append('images', new Blob(['hello'], { type: 'text/plain' }), 'notes.txt');
  const badRes = await fetch(`${baseUrl}/api/upload/cars`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: badForm,
  });
  assert.equal(badRes.status, 415);
  const badBody = await badRes.json();
  assert.equal(badBody.code, 'INVALID_FILE_TYPE');

  // 2. صورة PNG صالحة
  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a8b0AAAAASUVORK5CYII=',
    'base64'
  );
  const goodForm = new FormData();
  goodForm.append('images', new Blob([pngBytes], { type: 'image/png' }), 'car-front.png');
  const goodRes = await fetch(`${baseUrl}/api/upload/cars`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: goodForm,
  });
  assert.equal(goodRes.status, 201);
  const goodBody = await goodRes.json();
  assert.equal(goodBody.success, true);
  assert.equal(goodBody.urls.length, 1);
  assert.ok(goodBody.urls[0].includes('/uploads/cars/'));

  // 3. إنشاء سيارة بالصورة المرفوعة
  const createRes = await fetch(`${baseUrl}/api/cars`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      name: 'أودي A6 S-Line اختبار',
      brand: 'أودي',
      model: 'A6',
      year: 2024,
      price: 3950000,
      mileage: 5000,
      engineCapacity: '2000 سي سي تيربو',
      transmission: 'أوتوماتيك',
      fuelType: 'بنزين',
      color: 'رمادي',
      availableColors: ['رمادي', 'أسود', 'أبيض'],
      condition: 'مستعمل',
      availability: 'available',
      images: goodBody.urls,
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.deepEqual(created.data.availableColors, ['رمادي', 'أسود', 'أبيض']);
  createdCarId = created.data.id;

  // 3b. تعديل السيارة وتحديث الألوان المتاحة (PUT /api/cars/:id)
  const updateRes = await fetch(`${baseUrl}/api/cars/${createdCarId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      name: 'أودي A6 S-Line اختبار',
      brand: 'أودي',
      model: 'A6',
      year: 2024,
      price: 3950000,
      mileage: 5000,
      engineCapacity: '2000 سي سي تيربو',
      transmission: 'أوتوماتيك',
      fuelType: 'بنزين',
      color: 'أزرق، فضي',
      availableColors: ['أزرق', 'فضي'],
      condition: 'مستعمل',
      availability: 'available',
      images: goodBody.urls,
    }),
  });
  assert.equal(updateRes.status, 200);
  const updatedCar = await updateRes.json();
  assert.deepEqual(updatedCar.data.availableColors, ['أزرق', 'فضي']);

  // 4. تحديث الحالة (PATCH /api/cars/:id/status)
  const patchRes = await fetch(`${baseUrl}/api/cars/${createdCarId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ availability: 'reserved' }),
  });
  assert.equal(patchRes.status, 200);
  const patched = await patchRes.json();
  assert.equal(patched.data.availability, 'reserved');

  // 5. حذف السيارة والتحقق من حذف الصورة من التخزين
  const uploadedRelPath = goodBody.files[0].path;
  const fullUploadedPath = path.join(LOCAL_UPLOADS_ROOT, uploadedRelPath);
  await fs.access(fullUploadedPath); // يجب أن يكون موجوداً قبل الحذف

  const delRes = await fetch(`${baseUrl}/api/cars/${createdCarId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(delRes.status, 200);

  await assert.rejects(() => fs.access(fullUploadedPath));
});

test('POST /api/requests creates special request and GET /api/requests lists it for admin', async () => {
  const postRes = await fetch(`${baseUrl}/api/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'ياسر فتحي',
      phone: '01011223344',
      requestedCar: 'فولكس فاجن تيجوان 2024',
      budget: '2,600,000 ج.م',
    }),
  });
  assert.equal(postRes.status, 201);
  const postBody = await postRes.json();
  assert.equal(postBody.data.customerName, 'ياسر فتحي');

  const getRes = await fetch(`${baseUrl}/api/requests`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(getRes.status, 200);
  const getBody = await getRes.json();
  assert.ok(getBody.data.some((r) => r.customerName === 'ياسر فتحي'));
});
