import { Link } from 'react-router-dom';
import { MapPin, Clock, Phone, MessageCircle, ExternalLink } from 'lucide-react';
import { ENV } from '../../config/env';
import { buildGeneralWhatsAppLink } from '../../utils/formatters';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer
      id="contact-footer"
      className="border-t border-[#DDE2EA] dark:border-[#273142] bg-[#121822] text-[#F1F4F8]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Showroom Identity & Social */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-white">{ENV.SHOWROOM_NAME}</h2>
              <p className="text-xs font-semibold text-[#E0623A] mt-0.5">{ENV.SHOWROOM_SLOGAN}</p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#9BA6B8]">
                متخصصون في بيع سيارات الزيرو وكسر الزيرو بإدارة أ/ يوسف سمير الأشرم، مع إعلان الأسعار بوضوح على كل سيارة وتحديث يومي بأحدث السيارات والريلز.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <a
                href={buildGeneralWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>واتساب المعرض</span>
              </a>
              <a
                href={ENV.FACEBOOK_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition-colors"
              >
                <span>فيسبوك (+84 ألف متابع)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={ENV.MESSENGER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition-colors"
              >
                <span>ماسينجر</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Working Hours & Contact */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-display text-base font-bold text-white">مواعيد العمل والعنوان</h3>
            <ul className="space-y-3 text-sm text-[#9BA6B8]">
              <li className="flex items-start gap-3">
                <MapPin className="w-4.5 h-4.5 text-[#E0623A] shrink-0 mt-0.5" />
                <span>شارع الشهيد عبد المنعم رياض، الرياض، كفر الشيخ.</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4.5 h-4.5 text-[#E0623A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">مفتوح 24 ساعة</p>
                  <p className="text-xs text-[#9BA6B8]/80 mt-0.5">متاحون لاستقبالكم والرد على استفساراتكم طوال اليوم</p>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4.5 h-4.5 text-[#E0623A] shrink-0" />
                <a href={`tel:${ENV.PHONE_DISPLAY}`} className="hover:text-white transition-colors tabular-nums" dir="ltr">
                  {ENV.PHONE_DISPLAY}
                </a>
                <span className="text-xs text-[#9BA6B8]">(تليفون وواتساب)</span>
              </li>
            </ul>
          </div>

          {/* Location Map */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">موقع المعرض على الخريطة</h3>
              <a
                href={ENV.MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#E0623A] hover:underline"
              >
                <span>فتح في خرائط جوجل</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#1E2633] h-44">
              <iframe
                title="موقع معرض الأشرم لتجارة السيارات على الخريطة"
                src="https://maps.google.com/maps?q=%D8%A7%D9%84%D8%B1%D9%8A%D8%A7%D8%B6%20%D9%83%D9%81%D8%B1%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE&t=&z=14&ie=UTF8&iwloc=&output=embed"
                className="h-full w-full border-0 opacity-90"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9BA6B8]">
          <p>© {CURRENT_YEAR} {ENV.SHOWROOM_NAME} — إدارة أ/ يوسف سمير الأشرم.</p>
          <div className="flex items-center gap-5">
            <Link to="/cars" className="hover:text-white transition-colors">
              تصفح المعرض
            </Link>
            <Link to="/request-car" className="hover:text-white transition-colors">
              اطلب سيارة خاصة
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
