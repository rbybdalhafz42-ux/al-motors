import { useEffect, useState } from 'react';
import { X, UploadCloud, Trash2, Star, AlertCircle, Loader2, Plus } from 'lucide-react';
import { ENV } from '../../config/env';
import { createCar, updateCar } from '../../services/carsService';
import { uploadCarImages, validateImageFiles } from '../../services/uploadService';
import { useToast } from '../../context/ToastContext';
import { PRESET_COLOR_SWATCHES } from '../../utils/colorSwatches';
import ColorSwatchDot from '../common/ColorSwatchDot';

const EMPTY_FORM = {
  name: '',
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  price: '',
  mileage: 0,
  engineCapacity: '',
  transmission: 'أوتوماتيك',
  fuelType: 'بنزين',
  color: '',
  condition: 'مستعمل',
  availability: 'available',
  description: '',
  featuresText: '',
};

export default function CarFormModal({ isOpen, onClose, initialCar = null, onSaved }) {
  const isEditing = Boolean(initialCar);
  const { showToast } = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [availableColors, setAvailableColors] = useState([]);
  const [customColorInput, setCustomColorInput] = useState('');
  const [uploadedImages, setUploadedImages] = useState([]);
  const [pendingFiles, setPendingFiles] = useState([]); // { id, file, previewUrl }
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialCar) {
      setForm({
        name: initialCar.name || '',
        brand: initialCar.brand || '',
        model: initialCar.model || '',
        year: initialCar.year || new Date().getFullYear(),
        price: initialCar.price || '',
        mileage: initialCar.mileage ?? 0,
        engineCapacity: initialCar.engineCapacity || '',
        transmission: initialCar.transmission || 'أوتوماتيك',
        fuelType: initialCar.fuelType || 'بنزين',
        color: initialCar.color || '',
        condition: initialCar.condition || 'مستعمل',
        availability: initialCar.availability || 'available',
        description: initialCar.description || '',
        featuresText: Array.isArray(initialCar.features) ? initialCar.features.join('، ') : '',
      });
      setUploadedImages(Array.isArray(initialCar.images) ? initialCar.images : []);
      const initialColors =
        Array.isArray(initialCar.availableColors) && initialCar.availableColors.length > 0
          ? initialCar.availableColors
          : initialCar.color && initialCar.color !== 'غير محدد'
            ? initialCar.color.split(/[,،]/).map((c) => c.trim()).filter(Boolean)
            : [];
      setAvailableColors(initialColors);
    } else {
      setForm(EMPTY_FORM);
      setAvailableColors([]);
      setUploadedImages([]);
    }
    setCustomColorInput('');
    setPendingFiles([]);
    setUploadProgress(0);
    setFieldErrors({});
    setFormError('');
  }, [isOpen, initialCar]);

  // تنظيف روابط ObjectURL عند إزالة المعاينة
  useEffect(() => {
    return () => {
      pendingFiles.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, [pendingFiles]);

  if (!isOpen) return null;

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    if (formError) setFormError('');
  };

  const handleFilesSelected = (fileList) => {
    setFormError('');
    if (fieldErrors.images) setFieldErrors((prev) => ({ ...prev, images: '' }));

    try {
      const existingTotal = uploadedImages.length + pendingFiles.length;
      const validFiles = validateImageFiles(fileList, existingTotal);
      const nextPending = validFiles.map((file) => ({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      }));
      setPendingFiles((prev) => [...prev, ...nextPending]);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const removeUploadedImage = (idx) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const setPrimaryUploadedImage = (idx) => {
    setUploadedImages((prev) => {
      if (idx === 0) return prev;
      const copy = [...prev];
      const [picked] = copy.splice(idx, 1);
      return [picked, ...copy];
    });
  };

  const removePendingFile = (id) => {
    setPendingFiles((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    if (uploadedImages.length + pendingFiles.length === 0) {
      setFieldErrors({ images: 'يرجى إضافة صورة واحدة على الأقل للسيارة.' });
      setFormError('يرجى إضافة صورة واحدة على الأقل للسيارة.');
      return;
    }

    setSaving(true);
    try {
      let finalImages = [...uploadedImages];

      // 1. رفع الصور الجديدة أولاً مع تتبع التقدم
      if (pendingFiles.length > 0) {
        setIsUploading(true);
        setUploadProgress(5);
        const filesToUpload = pendingFiles.map((p) => p.file);
        const newUrls = await uploadCarImages(filesToUpload, {
          existingCount: uploadedImages.length,
          onProgress: (pct) => setUploadProgress(pct),
        });
        finalImages = [...finalImages, ...newUrls];
        setIsUploading(false);
      }

      // 2. إرسال بيانات السيارة
      const features = form.featuresText
        .split(/[,،]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const normalizedColors = Array.from(
        new Set(availableColors.map((c) => c.trim()).filter(Boolean))
      );

      const payload = {
        name: form.name.trim(),
        brand: form.brand.trim(),
        model: form.model.trim(),
        year: Number(form.year),
        price: Number(form.price),
        mileage: Number(form.mileage),
        engineCapacity: form.engineCapacity.trim() || 'غير محدد',
        transmission: form.transmission,
        fuelType: form.fuelType,
        color: normalizedColors.length > 0 ? normalizedColors.join('، ') : form.color.trim() || 'غير محدد',
        availableColors: normalizedColors,
        condition: form.condition,
        availability: form.availability,
        description: form.description.trim(),
        features,
        images: finalImages,
      };

      const savedCar = isEditing
        ? await updateCar(initialCar.id, payload)
        : await createCar(payload);

      showToast(isEditing ? 'تم تحديث بيانات السيارة بنجاح.' : 'تمت إضافة السيارة للمعرض بنجاح.', 'success');
      onSaved(savedCar, isEditing);
      onClose();
    } catch (err) {
      setIsUploading(false);
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      setFormError(err.message || 'تعذر حفظ بيانات السيارة.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] px-3.5 py-2.5 text-sm text-[#121822] dark:text-[#F1F4F8] focus:border-[#B84A27] focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'تعديل بيانات السيارة' : 'إضافة سيارة جديدة'}
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] px-5 sm:px-6 py-4">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#121822] dark:text-[#F1F4F8]">
            {isEditing ? `تعديل: ${initialCar.name}` : 'إضافة سيارة جديدة'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DDE2EA] dark:border-[#273142] text-[#525D6E] hover:text-[#121822] dark:hover:text-white"
            aria-label="إغلاق النافذة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs sm:text-sm text-red-700 dark:text-red-300"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Images Upload Section */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#121822] dark:text-[#F1F4F8]">
                صور السيارة ({uploadedImages.length + pendingFiles.length} / {ENV.MAX_IMAGES_PER_CAR})
              </label>
              <span className="text-[11px] text-[#525D6E] dark:text-[#9BA6B8]">
                الحد الأقصى {ENV.MAX_IMAGE_SIZE_MB} ميجابايت للصورة • JPG / PNG / WEBP
              </span>
            </div>

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.length) handleFilesSelected(e.dataTransfer.files);
              }}
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DDE2EA] dark:border-[#273142] hover:border-[#B84A27] dark:hover:border-[#E0623A] bg-[#F6F7F9]/70 dark:bg-[#0D1117]/60 px-4 py-6 text-center cursor-pointer transition-colors"
            >
              <UploadCloud className="w-8 h-8 text-[#B84A27] dark:text-[#E0623A] mb-2" />
              <span className="text-sm font-semibold text-[#121822] dark:text-[#F1F4F8]">
                اسحب الصور هنا أو اضغط للاختيار
              </span>
              <span className="mt-1 text-xs text-[#525D6E] dark:text-[#9BA6B8]">
                يمكنك اختيار عدة صور معاً ومعاينتها قبل الحفظ
              </span>
              <input
                type="file"
                multiple
                accept={ENV.ALLOWED_IMAGE_TYPES.join(',')}
                onChange={(e) => {
                  if (e.target.files?.length) handleFilesSelected(e.target.files);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>

            {fieldErrors.images && (
              <p className="text-xs text-red-600 dark:text-red-400">{fieldErrors.images}</p>
            )}

            {/* Existing + Pending Previews */}
            {(uploadedImages.length > 0 || pendingFiles.length > 0) && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {uploadedImages.map((url, idx) => (
                  <div
                    key={`${url.slice(0, 32)}-${idx}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#EBEEF3]"
                  >
                    <img src={url} alt={`صورة ${idx + 1}`} className="h-full w-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute top-1.5 right-1.5 rounded-md bg-[#192A45]/90 px-2 py-0.5 text-[10px] font-bold text-white">
                        رئيسية
                      </span>
                    )}
                    <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                      {idx !== 0 && (
                        <button
                          type="button"
                          onClick={() => setPrimaryUploadedImage(idx)}
                          title="تعيين كصورة رئيسية"
                          className="rounded-lg bg-black/70 hover:bg-black px-2 py-1 text-[10px] font-semibold text-white flex items-center gap-1"
                        >
                          <Star className="w-3 h-3" />
                          <span>رئيسية</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeUploadedImage(idx)}
                        className="mr-auto flex h-7 w-7 items-center justify-center rounded-lg bg-red-600/90 hover:bg-red-700 text-white"
                        aria-label="حذف الصورة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {pendingFiles.map((item) => (
                  <div
                    key={item.id}
                    className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-[#B84A27]/60 bg-[#EBEEF3]"
                  >
                    <img src={item.previewUrl} alt={item.file.name} className="h-full w-full object-cover" />
                    <span className="absolute top-1.5 right-1.5 rounded-md bg-[#B84A27] px-2 py-0.5 text-[10px] font-bold text-white">
                      جاهزة للرفع
                    </span>
                    <button
                      type="button"
                      onClick={() => removePendingFile(item.id)}
                      className="absolute bottom-1.5 left-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-red-600/90 hover:bg-red-700 text-white"
                      aria-label="إزالة الصورة قبل الرفع"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Progress Bar */}
            {isUploading && (
              <div className="rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>جاري رفع الصور إلى الخادم...</span>
                  <span className="tabular-nums">{uploadProgress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#DDE2EA] dark:bg-[#273142]">
                  <div
                    className="h-full bg-[#B84A27] dark:bg-[#E0623A] transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Car Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">اسم السيارة بالكامل *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleFieldChange}
                placeholder="مثال: مرسيدس بنز E300 AMG Line"
                className={inputClass}
              />
              {fieldErrors.name && <p className="mt-1 text-xs text-red-500">{fieldErrors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">الماركة *</label>
              <input
                name="brand"
                value={form.brand}
                onChange={handleFieldChange}
                placeholder="مثال: مرسيدس"
                className={inputClass}
              />
              {fieldErrors.brand && <p className="mt-1 text-xs text-red-500">{fieldErrors.brand}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">الموديل *</label>
              <input
                name="model"
                value={form.model}
                onChange={handleFieldChange}
                placeholder="مثال: E300"
                className={inputClass}
              />
              {fieldErrors.model && <p className="mt-1 text-xs text-red-500">{fieldErrors.model}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">سنة الصنع *</label>
              <input
                name="year"
                type="number"
                value={form.year}
                onChange={handleFieldChange}
                className={`${inputClass} tabular-nums`}
              />
              {fieldErrors.year && <p className="mt-1 text-xs text-red-500">{fieldErrors.year}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">السعر ({ENV.CURRENCY_LABEL}) *</label>
              <input
                name="price"
                type="number"
                value={form.price}
                onChange={handleFieldChange}
                placeholder="2500000"
                className={`${inputClass} tabular-nums`}
              />
              {fieldErrors.price && <p className="mt-1 text-xs text-red-500">{fieldErrors.price}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">الكيلومترات (0 للزيرو) *</label>
              <input
                name="mileage"
                type="number"
                value={form.mileage}
                onChange={handleFieldChange}
                className={`${inputClass} tabular-nums`}
              />
              {fieldErrors.mileage && <p className="mt-1 text-xs text-red-500">{fieldErrors.mileage}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">سعة المحرك</label>
              <input
                name="engineCapacity"
                value={form.engineCapacity}
                onChange={handleFieldChange}
                placeholder="مثال: 2000 سي سي تيربو"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">ناقل الحركة</label>
              <select name="transmission" value={form.transmission} onChange={handleFieldChange} className={inputClass}>
                <option value="أوتوماتيك">أوتوماتيك</option>
                <option value="مانيوال">مانيوال</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">نوع الوقود</label>
              <select name="fuelType" value={form.fuelType} onChange={handleFieldChange} className={inputClass}>
                <option value="بنزين">بنزين</option>
                <option value="هايبرد">هايبرد</option>
                <option value="كهرباء">كهرباء</option>
                <option value="ديزل">ديزل</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">الألوان المتاحة من السيارة</label>
              <div className="rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9]/70 dark:bg-[#0D1117]/60 p-3 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_COLOR_SWATCHES.map((preset) => {
                    const selected = availableColors.includes(preset.name);
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setAvailableColors((prev) =>
                            selected ? prev.filter((c) => c !== preset.name) : [...prev, preset.name]
                          )
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-colors ${
                          selected
                            ? 'bg-[#B84A27] border-[#B84A27] text-white dark:bg-[#E0623A] dark:border-[#E0623A]'
                            : 'bg-white dark:bg-[#151B24] border-[#DDE2EA] dark:border-[#273142] text-[#121822] dark:text-[#F1F4F8] hover:border-[#B84A27]'
                        }`}
                      >
                        <ColorSwatchDot colorName={preset.name} hex={preset.hex} size="sm" />
                        <span>{preset.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    {customColorInput.trim() && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center pointer-events-none">
                        <ColorSwatchDot colorName={customColorInput} size="sm" />
                      </span>
                    )}
                    <input
                      type="text"
                      value={customColorInput}
                      onChange={(e) => setCustomColorInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const val = customColorInput.trim();
                          if (val && !availableColors.includes(val)) {
                            setAvailableColors((prev) => [...prev, val]);
                          }
                          setCustomColorInput('');
                        }
                      }}
                      placeholder="أضف لوناً آخر (مثال: أسود أوبسيديان، فيراني)..."
                      className={`${inputClass} ${customColorInput.trim() ? 'pr-9' : ''}`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const val = customColorInput.trim();
                      if (val && !availableColors.includes(val)) {
                        setAvailableColors((prev) => [...prev, val]);
                      }
                      setCustomColorInput('');
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#192A45] hover:bg-[#B84A27] dark:bg-[#2B4570] dark:hover:bg-[#E0623A] px-3.5 py-2 text-xs font-bold text-white shrink-0 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة</span>
                  </button>
                </div>

                {availableColors.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#DDE2EA] dark:border-[#273142]">
                    {availableColors.map((clr) => (
                      <span
                        key={clr}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#151B24] border border-[#DDE2EA] dark:border-[#273142] px-3 py-1 text-xs font-semibold text-[#121822] dark:text-[#F1F4F8]"
                      >
                        <ColorSwatchDot colorName={clr} size="sm" />
                        <span>{clr}</span>
                        <button
                          type="button"
                          onClick={() => setAvailableColors((prev) => prev.filter((c) => c !== clr))}
                          className="text-[#525D6E] hover:text-red-600 dark:hover:text-red-400"
                          aria-label={`إزالة لون ${clr}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">الحالة (جديد / مستعمل)</label>
              <select name="condition" value={form.condition} onChange={handleFieldChange} className={inputClass}>
                <option value="جديد">جديد</option>
                <option value="مستعمل">مستعمل</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">حالة التوفر</label>
              <select name="availability" value={form.availability} onChange={handleFieldChange} className={inputClass}>
                <option value="available">متاحة</option>
                <option value="reserved">محجوزة</option>
                <option value="sold">تم البيع</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">المزايا والتجهيزات (افصل بينها بفاصلة ،)</label>
              <input
                name="featuresText"
                value={form.featuresText}
                onChange={handleFieldChange}
                placeholder="مثال: فابريكا بالكامل، سقف بانوراما، كاميرا 360"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">الوصف وملاحظات الفحص</label>
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={handleFieldChange}
                placeholder="اكتب حالة السيارة وتفاصيل الصيانة والفحص الفني..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-3 border-t border-[#DDE2EA] dark:border-[#273142]">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-[#DDE2EA] dark:border-[#273142] px-5 py-2.5 text-sm font-semibold text-[#121822] dark:text-[#F1F4F8]"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B84A27] hover:bg-[#9E3D1F] dark:bg-[#E0623A] dark:hover:bg-[#F0734B] disabled:opacity-60 px-6 py-2.5 text-sm font-bold text-white transition-colors"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isUploading ? 'جاري رفع الصور...' : 'جاري الحفظ...'}</span>
                </>
              ) : (
                <span>{isEditing ? 'حفظ التعديلات' : 'نشر السيارة في المعرض'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
