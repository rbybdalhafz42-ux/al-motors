import { ShieldCheck, Clock, PhoneCall } from 'lucide-react';
import SpecialRequestForm from '../components/forms/SpecialRequestForm';
import { ENV } from '../config/env';

export default function RequestCarPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#121822] dark:text-[#F1F4F8]">
            اطلب سيارة خاصة
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#525D6E] dark:text-[#9BA6B8]">
            تبحث عن سيارة بمواصفات أو فئة معينة غير متوفرة حالياً في الصالة؟ أرسل طلبك وسيتولى فريق {ENV.SHOWROOM_NAME} البحث عنها وفحصها بالكامل قبل عرضها عليك.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-4">
              <ShieldCheck className="w-5 h-5 text-[#B84A27] dark:text-[#E0623A] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-[#121822] dark:text-[#F1F4F8]">نفس معايير الفحص المعتمدة</h2>
                <p className="text-xs text-[#525D6E] dark:text-[#9BA6B8] mt-1">
                  لا نقترح عليك أي سيارة قبل التأكد من خلوها من الحوادث وسلامة أوراقها القانونية.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-4">
              <Clock className="w-5 h-5 text-[#B84A27] dark:text-[#E0623A] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-[#121822] dark:text-[#F1F4F8]">متابعة خلال 24 ساعة</h2>
                <p className="text-xs text-[#525D6E] dark:text-[#9BA6B8] mt-1">
                  يتواصل معك مسؤول المشتريات لتأكيد المواصفات وتزويدك بأقرب الخيارات المتاحة.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-4">
              <PhoneCall className="w-5 h-5 text-[#B84A27] dark:text-[#E0623A] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-[#121822] dark:text-[#F1F4F8]">استشارة مجانية بدون التزام</h2>
                <p className="text-xs text-[#525D6E] dark:text-[#9BA6B8] mt-1">
                  تقديم الطلب لا يلزمك بالشراء، ونساعدك في تقييم السعر العادل في السوق.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-5 sm:p-8">
          <h2 className="font-display text-xl font-bold text-[#121822] dark:text-[#F1F4F8] mb-5">
            تفاصيل السيارة المطلوبة
          </h2>
          <SpecialRequestForm />
        </div>
      </div>
    </div>
  );
}
