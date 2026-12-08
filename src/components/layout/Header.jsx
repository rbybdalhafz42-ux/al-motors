import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, MessageCircle } from 'lucide-react';
import { ENV } from '../../config/env';
import { useTheme } from '../../context/ThemeContext';
import { buildGeneralWhatsAppLink } from '../../utils/formatters';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const handleAnchorClick = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors px-2 py-1.5 rounded-lg ${
      isActive
        ? 'text-[#B84A27] dark:text-[#E0623A]'
        : 'text-[#121822]/80 dark:text-[#F1F4F8]/80 hover:text-[#B84A27] dark:hover:text-[#E0623A]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDE2EA] dark:border-[#273142] bg-[#FFFFFF]/90 dark:bg-[#0D1117]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 sm:h-18 items-center justify-between gap-2 sm:gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 lg:flex-none" onClick={() => setMobileOpen(false)}>
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#192A45] dark:bg-[#2B4570] text-white shadow-sm">
              <svg viewBox="0 0 32 32" className="w-5 h-5 sm:w-6 sm:h-6" fill="none" aria-hidden="true">
                <path
                  d="M5 19.5L8.5 11.5C9.2 10 10.6 9 12.2 9H19.8C21.4 9 22.8 10 23.5 11.5L27 19.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M3.5 19.5H28.5V23C28.5 23.8 27.8 24.5 27 24.5H5C4.2 24.5 3.5 23.8 3.5 23V19.5Z"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <circle cx="9" cy="24.5" r="2.2" fill="#E0623A" />
                <circle cx="23" cy="24.5" r="2.2" fill="#E0623A" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="font-display block text-sm sm:text-lg font-extrabold leading-tight text-[#121822] dark:text-[#F1F4F8] truncate">
                {ENV.SHOWROOM_NAME}
              </span>
              <span className="block text-[10px] sm:text-[11px] font-medium text-[#525D6E] dark:text-[#9BA6B8] truncate">
                {ENV.SHOWROOM_SLOGAN}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-5" aria-label="التنقل الرئيسي">
            <NavLink to="/" end className={navLinkClass}>
              الرئيسية
            </NavLink>
            <NavLink to="/cars" className={navLinkClass}>
              المعرض
            </NavLink>
            <button
              type="button"
              onClick={() => handleAnchorClick('about-showroom')}
              className="text-sm font-semibold text-[#121822]/80 dark:text-[#F1F4F8]/80 hover:text-[#B84A27] dark:hover:text-[#E0623A] transition-colors px-2 py-1.5"
            >
              عن المعرض
            </button>
            <NavLink to="/request-car" className={navLinkClass}>
              اطلب سيارة
            </NavLink>
            <button
              type="button"
              onClick={() => handleAnchorClick('contact-footer')}
              className="text-sm font-semibold text-[#121822]/80 dark:text-[#F1F4F8]/80 hover:text-[#B84A27] dark:hover:text-[#E0623A] transition-colors px-2 py-1.5"
            >
              تواصل معنا
            </button>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#151B24] text-[#121822] dark:text-[#F1F4F8] hover:border-[#B84A27] dark:hover:border-[#E0623A] transition-colors"
              aria-label={isDark ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'}
              title={isDark ? 'الوضع النهاري' : 'الوضع الليلي'}
            >
              {isDark ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            <a
              href={buildGeneralWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 sm:h-10 items-center gap-1.5 sm:gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-2.5 sm:px-4 text-xs sm:text-sm font-semibold text-white transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">تواصل واتساب</span>
              <span className="sm:hidden">واتساب</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-[#DDE2EA] dark:border-[#273142] text-[#121822] dark:text-[#F1F4F8]"
              aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] px-4 py-4 space-y-1.5">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                isActive
                  ? 'bg-[#B84A27]/10 text-[#B84A27] dark:text-[#E0623A]'
                  : 'text-[#121822] dark:text-[#F1F4F8]'
              }`
            }
          >
            الرئيسية
          </NavLink>
          <NavLink
            to="/cars"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                isActive
                  ? 'bg-[#B84A27]/10 text-[#B84A27] dark:text-[#E0623A]'
                  : 'text-[#121822] dark:text-[#F1F4F8]'
              }`
            }
          >
            المعرض
          </NavLink>
          <button
            type="button"
            onClick={() => handleAnchorClick('about-showroom')}
            className="w-full text-right block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#121822] dark:text-[#F1F4F8]"
          >
            عن المعرض
          </button>
          <NavLink
            to="/request-car"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                isActive
                  ? 'bg-[#B84A27]/10 text-[#B84A27] dark:text-[#E0623A]'
                  : 'text-[#121822] dark:text-[#F1F4F8]'
              }`
            }
          >
            اطلب سيارة
          </NavLink>
          <button
            type="button"
            onClick={() => handleAnchorClick('contact-footer')}
            className="w-full text-right block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#121822] dark:text-[#F1F4F8]"
          >
            تواصل معنا
          </button>
        </div>
      )}
    </header>
  );
}
