import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  FileCheck2,
  Zap,
  Award,
  MessageCircle,
  ArrowLeft,
  CarFront,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { ENV } from '../config/env';
import { getCars } from '../services/carsService';
import { buildGeneralWhatsAppLink } from '../utils/formatters';
import CarCard from '../components/common/CarCard';
import CarCardSkeleton from '../components/common/CarCardSkeleton';
import SpecialRequestForm from '../components/forms/SpecialRequestForm';

const ADVANTAGES = [
  {
    icon: ShieldCheck,
    title: 'فحص فني شامل 120 نقطة',
    desc: 'كل سيارة تخضع لفحص دقيق للمحرك والشاسيه والأنظمة الإلكترونية قبل عرضها في المعرض مع تقرير فني معتمد.',
  },
  {
    icon: FileCheck2,
    title: 'أوراق سليمة وضمان الملكية',
    desc: 'مراجعة قانونية ومرورية كاملة لجميع المستندات والتوكيلات والرخص لضمان نقل ملكية آمن وسريع.',
  },
  {
    icon: Zap,
    title: 'سهولة وسرعة الإجراءات',
    desc: 'إتمام إجراءات المعاينة والتعاقد ونقل الملكية أو التمويل البنكي في وقت قياسي وبخطوات واضحة.',
  },
  {
    icon: Award,
    title: 'الأشرم يعني الثقة',
    desc: 'أسعار معلنة وواضحة على كل سيارة، تحديث يومي بالريلز عبر صفحتنا، وإدارة مباشرة من أ/ يوسف سمير الأشرم.',
  },
];

export default function HomePage() {
  const [latestCars, setLatestCars] = useState([]);
  const [soldCars, setSoldCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const allCars = await getCars({ sort: 'newest' });
      const available = allCars.filter((c) => c.availability !== 'sold').slice(0, 6);
      const sold = allCars.filter((c) => c.availability === 'sold').slice(0, 3);
      setLatestCars(available);
      setSoldCars(sold);
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء تحميل السيارات.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Editorial Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] px-3.5 py-1.5 text-xs font-semibold text-[#192A45] dark:text-[#F1F4F8]">
                <span className="h-2 w-2 rounded-full bg-[#B84A27] dark:bg-[#E0623A]" />
                <span>{ENV.SHOWROOM_SLOGAN} • إدارة أ/ يوسف سمير الأشرم</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.2] text-[#121822] dark:text-[#F1F4F8]">
                {ENV.SHOWROOM_NAME}: سيارات زيرو وكسر زيرو بأسعار معلنة
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#525D6E] dark:text-[#9BA6B8] max-w-xl">
                نوفر أحدث سيارات الزيرو وكسر الزيرو (مثل جامبو 2027، شيفروليه 2027، وRBC موديل 25 وغيرها) بفحص شامل، أوراق مضمونة، وسعر واضح ومعلن على كل سيارة.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  to="/cars"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B84A27] hover:bg-[#9E3D1F] dark:bg-[#E0623A] dark:hover:bg-[#F0734B] px-6 py-3.5 text-sm sm:text-base font-bold text-white transition-colors"
                >
                  <CarFront className="w-5 h-5" />
                  <span>تصفح المعرض الآن</span>
                </Link>

                <a
                  href={buildGeneralWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] hover:border-emerald-600 px-6 py-3.5 text-sm sm:text-base font-bold text-[#121822] dark:text-[#F1F4F8] transition-colors"
                >
                  <MessageCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>تواصل واتساب (01070700592)</span>
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#DDE2EA] dark:border-[#273142]">
                <div>
                  <span className="font-display block text-xl sm:text-2xl font-extrabold text-[#121822] dark:text-[#F1F4F8] tabular-nums">
                    +84 ألف
                  </span>
                  <span className="text-xs text-[#525D6E] dark:text-[#9BA6B8]">متابع على فيسبوك</span>
                </div>
                <div>
                  <span className="font-display block text-xl sm:text-2xl font-extrabold text-[#121822] dark:text-[#F1F4F8] tabular-nums">
                    24 ساعة
                  </span>
                  <span className="text-xs text-[#525D6E] dark:text-[#9BA6B8]">مفتوح يومياً لخدمتكم</span>
                </div>
                <div>
                  <span className="font-display block text-xl sm:text-2xl font-extrabold text-[#121822] dark:text-[#F1F4F8] tabular-nums">
                    100%
                  </span>
                  <span className="text-xs text-[#525D6E] dark:text-[#9BA6B8]">أسعار معلنة وأوراق سليمة</span>
                </div>
              </div>
            </div>

            {/* Hero Showcase Image */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-[#DDE2EA] dark:border-[#273142] bg-[#121822] aspect-[16/10] lg:aspect-[5/4] shadow-xl">
                <img
                  src="/images/hero-showroom.jpg"
                  alt="معرض الأشرم لتجارة السيارات بالرياض كفر الشيخ"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 sm:p-6 text-white">
                  <p className="text-xs text-slate-200">شارع الشهيد عبد المنعم رياض — الرياض، كفر الشيخ</p>
                  <p className="font-display text-base sm:text-lg font-bold mt-0.5">
                    مفتوح 24 ساعة • سيارات زيرو وكسر زيرو
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us / About Section */}
      <section id="about-showroom" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#121822] dark:text-[#F1F4F8]">
            لماذا يختارنا العملاء عند شراء سيارتهم؟
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#525D6E] dark:text-[#9BA6B8]">
            نختصر عليك عناء البحث والمخاطرة من خلال معايير فحص وتوثيق صارمة في كل سيارة تدخل صالة العرض.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {ADVANTAGES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-5 sm:p-6"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#B84A27]/10 dark:bg-[#E0623A]/15 text-[#B84A27] dark:text-[#E0623A]">
                  <Icon className="w-5.5 h-5.5" />
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#121822] dark:text-[#F1F4F8] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#525D6E] dark:text-[#9BA6B8]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Latest Added Cars */}
      <section className="border-t border-[#DDE2EA] dark:border-[#273142] bg-white/60 dark:bg-[#151B24]/40 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#121822] dark:text-[#F1F4F8]">
                أحدث السيارات المضافة
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[#525D6E] dark:text-[#9BA6B8]">
                سيارات متاحة للمعاينة الفورية في صالة العرض
              </p>
            </div>
            <Link
              to="/cars"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B84A27] dark:text-[#E0623A] hover:underline"
            >
              <span>عرض كل السيارات</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
              <p className="text-sm font-semibold text-red-700 dark:text-red-300">{error}</p>
              <button
                type="button"
                onClick={loadData}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2 text-xs font-bold text-white"
              >
                <RefreshCw className="w-4 h-4" />
                <span>إعادة المحاولة</span>
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {[1, 2, 3].map((n) => (
                <CarCardSkeleton key={n} />
              ))}
            </div>
          ) : !error && latestCars.length === 0 ? (
            <div className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-10 text-center">
              <p className="text-sm text-[#525D6E] dark:text-[#9BA6B8]">لا توجد سيارات متاحة حالياً.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {latestCars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Sold Section */}
      {!loading && soldCars.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#121822] dark:text-[#F1F4F8]">
                تم بيعها مؤخراً
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[#525D6E] dark:text-[#9BA6B8]">
                نماذج لسيارات تم فحصها وتسليمها لعملائنا خلال الأيام الماضية
              </p>
            </div>
            <Link
              to="/cars?status=مباع"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#525D6E] dark:text-[#9BA6B8] hover:text-[#B84A27] dark:hover:text-[#E0623A]"
            >
              <span>سجل المبيعات</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {soldCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        </section>
      )}

      {/* Special Car Request Section */}
      <section className="border-t border-[#DDE2EA] dark:border-[#273142] bg-[#EBEEF3]/60 dark:bg-[#151B24]/50 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-6 sm:p-10 shadow-sm">
            <div className="max-w-2xl mb-6">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#121822] dark:text-[#F1F4F8]">
                لم تجد السيارة التي تبحث عنها؟
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#525D6E] dark:text-[#9BA6B8]">
                أخبرنا بالموديل والميزانية المناسبة، وسيتولى فريق المشتريات البحث عن السيارة وفحصها وتوفيرها لك بأفضل حالة.
              </p>
            </div>
            <SpecialRequestForm compact />
          </div>
        </div>
      </section>
    </div>
  );
}
