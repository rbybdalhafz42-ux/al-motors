import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';

export default function CarImageGallery({ images = [], carName = '' }) {
  const safeImages = images.length > 0 ? images : ['/images/hero-showroom.jpg'];
  const [rawIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const activeIndex = rawIndex < safeImages.length ? rawIndex : 0;

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setZoomOpen(false);
      if (e.key === 'ArrowLeft') setActiveIndex((i) => (i + 1) % safeImages.length);
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i - 1 + safeImages.length) % safeImages.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen, safeImages.length]);

  const goPrev = () => setActiveIndex((i) => (i - 1 + safeImages.length) % safeImages.length);
  const goNext = () => setActiveIndex((i) => (i + 1) % safeImages.length);

  return (
    <div className="space-y-3">
      {/* Main Image Frame */}
      <div className="relative overflow-hidden rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-[#EBEEF3] dark:bg-[#1E2633] aspect-[16/10] sm:aspect-[4/3]">
        <img
          src={safeImages[activeIndex]}
          alt={`${carName} - صورة ${activeIndex + 1}`}
          className="h-full w-full object-cover cursor-zoom-in transition-opacity duration-300"
          onClick={() => setZoomOpen(true)}
        />

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-xl bg-[#121822]/80 hover:bg-[#121822] px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors"
          aria-label="تكبير الصورة"
        >
          <Maximize2 className="w-4 h-4" />
          <span>تكبير</span>
        </button>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#121822]/70 hover:bg-[#121822] text-white backdrop-blur-sm transition-colors"
              aria-label="الصورة السابقة"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#121822]/70 hover:bg-[#121822] text-white backdrop-blur-sm transition-colors"
              aria-label="الصورة التالية"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="absolute bottom-3 right-3 rounded-full bg-[#121822]/75 px-3 py-1 text-xs font-semibold text-white tabular-nums backdrop-blur-sm">
              {activeIndex + 1} / {safeImages.length}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative h-18 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                idx === activeIndex
                  ? 'border-[#B84A27] dark:border-[#E0623A] opacity-100'
                  : 'border-transparent opacity-65 hover:opacity-100'
              }`}
            >
              <img src={src} alt={`${carName} مصغرة ${idx + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="معاينة الصورة بالحجم الكامل"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-4 left-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="إغلاق المعاينة"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="relative max-w-5xl w-full max-h-[85vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={safeImages[activeIndex]}
              alt={`${carName} - معاينة مكبرة`}
              className="max-h-[82vh] w-auto max-w-full rounded-xl object-contain"
            />

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 hover:bg-black text-white"
                  aria-label="الصورة السابقة"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 hover:bg-black text-white"
                  aria-label="الصورة التالية"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
