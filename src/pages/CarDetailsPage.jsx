import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MessageCircle,
  Share2,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import { getCarById } from '../services/carsService';
import { useToast } from '../context/ToastContext';
import {
  buildCarInquiryMessage,
  buildCarMessengerLink,
  buildCarWhatsAppLink,
  formatMileage,
  formatPrice,
  getAvailabilityMeta,
} from '../utils/formatters';
import StatusBadge from '../components/common/StatusBadge';
import ColorSwatchDot from '../components/common/ColorSwatchDot';
import CarImageGallery from '../components/cars/CarImageGallery';
import InstallmentCalculator from '../components/cars/InstallmentCalculator';

export default function CarDetailsPage() {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getCarById(id)
      .then((data) => {
        if (active) setCar(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'تعذر تحميل تفاصيل السيارة.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareTitle = car ? `${car.name} (${car.year})` : 'تفاصيل السيارة';
    try {
      if (navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: `${shareTitle} - السعر: ${formatPrice(car?.price)}`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        showToast('تم نسخ رابط السيارة بنجاح.', 'success');
      }
    } catch {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('تم نسخ رابط السيارة بنجاح.', 'success');
      } catch {
        showToast('لم يتمكن المتصفح من نسخ الرابط تلقائياً.', 'error');
      }
    }
  };

  const handleMessengerClick = async () => {
    if (!car) return;
    const message = buildCarInquiryMessage(car, window.location.href);
    try {
      await navigator.clipboard.writeText(message);
      showToast('تم نسخ تفاصيل السيارة تلقائياً لتتمكن من لصقها مباشرة في ماسينجر.', 'info', 5000);
    } catch {
      // ignore clipboard errors
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 animate-pulse space-y-6">
        <div className="h-5 w-48 rounded bg-[#EBEEF3] dark:bg-[#1E2633]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 aspect-[4/3] rounded-2xl bg-[#EBEEF3] dark:bg-[#1E2633]" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-8 w-3/4 rounded bg-[#EBEEF3] dark:bg-[#1E2633]" />
            <div className="h-10 w-1/2 rounded bg-[#EBEEF3] dark:bg-[#1E2633]" />
            <div className="h-44 rounded-2xl bg-[#EBEEF3] dark:bg-[#1E2633]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#121822] dark:text-[#F1F4F8]">
          {error || 'السيارة غير موجودة'}
        </h1>
        <Link
          to="/cars"
          className="inline-flex items-center gap-2 rounded-xl bg-[#192A45] px-5 py-3 text-sm font-bold text-white"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى المعرض</span>
        </Link>
      </div>
    );
  }

  const pageUrl = typeof window !== 'undefined' ? window.location.href : '';
  const whatsappUrl = buildCarWhatsAppLink(car, pageUrl);
  const messengerUrl = buildCarMessengerLink(car, pageUrl);
  const availabilityLabel = getAvailabilityMeta(car.availability).label;

  const specsRows = [
    { label: 'الماركة', value: car.brand },
    { label: 'الموديل', value: car.model },
    { label: 'سنة الصنع', value: car.year },
    { label: 'الكيلومترات', value: formatMileage(car.mileage) },
    { label: 'سعة المحرك', value: car.engineCapacity },
    { label: 'ناقل الحركة', value: car.transmission },
    { label: 'نوع الوقود', value: car.fuelType },
    {
      label: car.availableColors?.length > 1 ? 'الألوان المتاحة' : 'اللون',
      value:
        car.availableColors && car.availableColors.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {car.availableColors.map((clr) => (
              <span
                key={clr}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#1E2633] px-2.5 py-0.5 text-xs font-semibold"
              >
                <ColorSwatchDot colorName={clr} size="sm" />
                <span>{clr}</span>
              </span>
            ))}
          </div>
        ) : (
          car.color
        ),
    },
    { label: 'الحالة', value: car.condition },
    { label: 'حالة التوفر', value: availabilityLabel },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#525D6E] dark:text-[#9BA6B8] mb-6">
        <Link to="/" className="hover:text-[#B84A27] dark:hover:text-[#E0623A]">
          الرئيسية
        </Link>
        <span>/</span>
        <Link to="/cars" className="hover:text-[#B84A27] dark:hover:text-[#E0623A]">
          المعرض
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#121822] dark:text-[#F1F4F8] truncate">{car.name}</span>
      </nav>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Right Column (RTL Start): Gallery + Description + Specs */}
        <div className="lg:col-span-7 space-y-6">
          <CarImageGallery images={car.images} carName={car.name} />

          {/* Description & Highlights */}
          <section className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#121822] dark:text-[#F1F4F8]">
              الوصف وملاحظات الفحص
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#525D6E] dark:text-[#9BA6B8] whitespace-pre-line">
              {car.description || 'السيارة مفحوصة فنياً بالكامل وجاهزة للمعاينة في مقر المعرض.'}
            </p>

            {car.features && car.features.length > 0 && (
              <div className="pt-3 border-t border-[#DDE2EA] dark:border-[#273142]">
                <h3 className="text-xs font-bold text-[#121822] dark:text-[#F1F4F8] mb-2.5">
                  أبرز المزايا والتجهيزات
                </h3>
                <div className="flex flex-wrap gap-2">
                  {car.features.map((feat) => (
                    <span
                      key={feat}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#F6F7F9] dark:bg-[#1E2633] px-3 py-1.5 text-xs font-semibold text-[#121822] dark:text-[#F1F4F8]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{feat}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Technical Specifications Table */}
          <section className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-[#DDE2EA] dark:border-[#273142]">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#121822] dark:text-[#F1F4F8]">
                المواصفات الفنية
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-[#DDE2EA] dark:divide-[#273142]">
                  {specsRows.map((row) => (
                    <tr key={row.label} className="hover:bg-[#F6F7F9]/60 dark:hover:bg-[#1E2633]/40">
                      <th
                        scope="row"
                        className="w-2/5 px-5 sm:px-6 py-3.5 text-right font-semibold text-[#525D6E] dark:text-[#9BA6B8]"
                      >
                        {row.label}
                      </th>
                      <td className="px-5 sm:px-6 py-3.5 font-semibold text-[#121822] dark:text-[#F1F4F8] tabular-nums">
                        {row.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Left Column (RTL End): Summary + Direct Contact + Calculator */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StatusBadge availability={car.availability} size="md" />
                <span className="rounded-full bg-[#EBEEF3] dark:bg-[#1E2633] px-3 py-1 text-xs font-semibold text-[#121822] dark:text-[#F1F4F8]">
                  {car.condition}
                </span>
              </div>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE2EA] dark:border-[#273142] px-3 py-1.5 text-xs font-semibold text-[#121822] dark:text-[#F1F4F8] hover:border-[#B84A27] transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>مشاركة الرابط</span>
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#525D6E] dark:text-[#9BA6B8] mb-1">
                {car.brand} • {car.model} • {car.year}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#121822] dark:text-[#F1F4F8]">
                {car.name}
              </h1>
            </div>

            <div className="rounded-xl bg-[#F6F7F9] dark:bg-[#0D1117] border border-[#DDE2EA] dark:border-[#273142] p-4">
              <span className="block text-xs text-[#525D6E] dark:text-[#9BA6B8]">السعر النقدي المعلن</span>
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#B84A27] dark:text-[#E0623A] tabular-nums">
                {formatPrice(car.price)}
              </span>
            </div>

            {/* Direct Pre-filled Contact CTAs */}
            <div className="space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                <span>تواصل عبر واتساب (رسالة جاهزة)</span>
              </a>

              <a
                href={messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleMessengerClick}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] px-5 py-3.5 text-sm font-bold text-white transition-colors"
              >
                <MessageSquare className="w-5 h-5" />
                <span>تواصل عبر فيسبوك / ماسينجر</span>
              </a>
            </div>

            <p className="text-xs text-[#525D6E] dark:text-[#9BA6B8] leading-relaxed">
              تتضمن رسالة التواصل تلقائياً اسم السيارة ({car.name})، الموديل، السعر، ورابط هذه الصفحة لتسهيل الرد السريع من فريق المبيعات.
            </p>
          </div>

          <InstallmentCalculator price={car.price} />
        </div>
      </div>
    </div>
  );
}
