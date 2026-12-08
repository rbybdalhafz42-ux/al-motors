import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, RotateCcw, AlertCircle } from 'lucide-react';
import { getCars } from '../services/carsService';
import CarCard from '../components/common/CarCard';
import CarCardSkeleton from '../components/common/CarCardSkeleton';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allCarsForOptions, setAllCarsForOptions] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || 'all',
    brand: searchParams.get('brand') || 'all',
    priceRange: searchParams.get('priceRange') || 'all',
    year: searchParams.get('year') || 'all',
    transmission: searchParams.get('transmission') || 'all',
    sort: searchParams.get('sort') || 'newest',
  });

  // جلب القائمة الكاملة مرة لاستخراج خيارات الماركات والسنوات المتاحة
  useEffect(() => {
    getCars()
      .then((list) => setAllCarsForOptions(list))
      .catch(() => {});
  }, []);

  const fetchFiltered = async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const list = await getCars(activeFilters);
      setCars(list);
    } catch (err) {
      setError(err.message || 'تعذر تحميل قائمة السيارات.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFiltered(filters);
    }, 180);
    return () => clearTimeout(timer);
  }, [filters]);

  const brands = useMemo(() => {
    const set = new Set(allCarsForOptions.map((c) => c.brand).filter(Boolean));
    return Array.from(set);
  }, [allCarsForOptions]);

  const years = useMemo(() => {
    const set = new Set(allCarsForOptions.map((c) => c.year).filter(Boolean));
    return Array.from(set).sort((a, b) => b - a);
  }, [allCarsForOptions]);

  const updateFilter = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    const params = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v && v !== 'all' && !(k === 'sort' && v === 'newest')) {
        params.set(k, v);
      }
    });
    setSearchParams(params, { replace: true });
  };

  const resetFilters = () => {
    const clean = {
      search: '',
      status: 'all',
      brand: 'all',
      priceRange: 'all',
      year: 'all',
      transmission: 'all',
      sort: 'newest',
    };
    setFilters(clean);
    setSearchParams({}, { replace: true });
  };

  const activeFilterCount = [
    filters.status !== 'all',
    filters.brand !== 'all',
    filters.priceRange !== 'all',
    filters.year !== 'all',
    filters.transmission !== 'all',
    Boolean(filters.search.trim()),
  ].filter(Boolean).length;

  const selectClass =
    'w-full rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] px-3 py-2.5 text-sm text-[#121822] dark:text-[#F1F4F8] focus:border-[#B84A27] focus:outline-none';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#121822] dark:text-[#F1F4F8]">
          معرض السيارات
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-[#525D6E] dark:text-[#9BA6B8]">
          ابحث بالاسم أو الموديل وصفِّ النتائج حسب السعر والحالة وسنة الصنع
        </p>
      </div>

      {/* Search & Controls Bar */}
      <div className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-4 sm:p-5 mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4.5 h-4.5 text-[#525D6E] dark:text-[#9BA6B8] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="ابحث باسم السيارة، الماركة، أو الموديل (مثال: مرسيدس، X5، كامري)..."
              className="w-full rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] pr-10 pl-4 py-2.5 text-sm text-[#121822] dark:text-[#F1F4F8] placeholder-[#525D6E]/70 focus:border-[#B84A27] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="lg:hidden flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] px-4 py-2.5 text-sm font-semibold text-[#121822] dark:text-[#F1F4F8]"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>الفلاتر</span>
              {activeFilterCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#B84A27] text-[11px] font-bold text-white tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <select
              aria-label="ترتيب السيارات"
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] px-3.5 py-2.5 text-sm font-medium text-[#121822] dark:text-[#F1F4F8] focus:border-[#B84A27] focus:outline-none"
            >
              <option value="newest">الأحدث إضافة</option>
              <option value="price_asc">السعر: من الأقل للأعلى</option>
              <option value="price_desc">السعر: من الأعلى للأقل</option>
              <option value="year_desc">سنة الصنع: الأحدث</option>
            </select>
          </div>
        </div>

        {/* Filters Grid */}
        <div className={`${mobileFiltersOpen ? 'grid' : 'hidden'} lg:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-[#DDE2EA] dark:border-[#273142]`}>
          <div>
            <label htmlFor="f-status" className="block text-[11px] font-semibold text-[#525D6E] dark:text-[#9BA6B8] mb-1">
              الحالة
            </label>
            <select
              id="f-status"
              value={filters.status}
              onChange={(e) => updateFilter('status', e.target.value)}
              className={selectClass}
            >
              <option value="all">الكل</option>
              <option value="جديد">جديد</option>
              <option value="مستعمل">مستعمل</option>
              <option value="محجوز">محجوز</option>
              <option value="مباع">مباع</option>
            </select>
          </div>

          <div>
            <label htmlFor="f-brand" className="block text-[11px] font-semibold text-[#525D6E] dark:text-[#9BA6B8] mb-1">
              الماركة
            </label>
            <select
              id="f-brand"
              value={filters.brand}
              onChange={(e) => updateFilter('brand', e.target.value)}
              className={selectClass}
            >
              <option value="all">جميع الماركات</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-price" className="block text-[11px] font-semibold text-[#525D6E] dark:text-[#9BA6B8] mb-1">
              الفئة السعرية
            </label>
            <select
              id="f-price"
              value={filters.priceRange}
              onChange={(e) => updateFilter('priceRange', e.target.value)}
              className={selectClass}
            >
              <option value="all">جميع الأسعار</option>
              <option value="under_2m">أقل من 2 مليون</option>
              <option value="2m_to_4m">من 2 إلى 4 مليون</option>
              <option value="over_4m">أكثر من 4 مليون</option>
            </select>
          </div>

          <div>
            <label htmlFor="f-year" className="block text-[11px] font-semibold text-[#525D6E] dark:text-[#9BA6B8] mb-1">
              سنة الصنع
            </label>
            <select
              id="f-year"
              value={filters.year}
              onChange={(e) => updateFilter('year', e.target.value)}
              className={selectClass}
            >
              <option value="all">كل السنوات</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-transmission" className="block text-[11px] font-semibold text-[#525D6E] dark:text-[#9BA6B8] mb-1">
              ناقل الحركة
            </label>
            <select
              id="f-transmission"
              value={filters.transmission}
              onChange={(e) => updateFilter('transmission', e.target.value)}
              className={selectClass}
            >
              <option value="all">الكل</option>
              <option value="أوتوماتيك">أوتوماتيك</option>
              <option value="مانيوال">مانيوال</option>
            </select>
          </div>
        </div>

        {/* Active filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525D6E] dark:text-[#9BA6B8]">
          <span>
            النتائج المعروضة: <strong className="text-[#121822] dark:text-white tabular-nums">{cars.length}</strong> سيارة
          </span>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-semibold text-[#B84A27] dark:text-[#E0623A] hover:underline"
            >
              <X className="w-3.5 h-3.5" />
              <span>إعادة ضبط الفلاتر</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
          <p className="text-sm font-semibold text-red-700 dark:text-red-300">{error}</p>
          <button
            type="button"
            onClick={() => fetchFiltered(filters)}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <CarCardSkeleton key={n} />
          ))}
        </div>
      ) : !error && cars.length === 0 ? (
        <div className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-10 sm:p-14 text-center space-y-4">
          <h2 className="font-display text-xl font-bold text-[#121822] dark:text-[#F1F4F8]">
            لا توجد سيارات تطابق بحثك الحالي
          </h2>
          <p className="text-sm text-[#525D6E] dark:text-[#9BA6B8] max-w-md mx-auto">
            جرب تغيير خيارات الفلترة، أو أرسل لنا طلب سيارة خاصة لنوفرها لك حسب مواصفاتك.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DDE2EA] dark:border-[#273142] px-5 py-2.5 text-sm font-semibold text-[#121822] dark:text-[#F1F4F8]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>عرض كل السيارات</span>
            </button>
            <Link
              to="/request-car"
              className="inline-flex items-center gap-2 rounded-xl bg-[#B84A27] dark:bg-[#E0623A] px-5 py-2.5 text-sm font-bold text-white"
            >
              <span>اطلب سيارة خاصة</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {cars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}
    </div>
  );
}
