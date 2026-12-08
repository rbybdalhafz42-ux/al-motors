import { Link } from 'react-router-dom';
import { Calendar, Gauge, Settings2, ArrowUpLeft } from 'lucide-react';
import StatusBadge from './StatusBadge';
import ColorSwatchDot from './ColorSwatchDot';
import { formatMileage, formatPrice } from '../../utils/formatters';

export default function CarCard({ car }) {
  const isSold = car.availability === 'sold';
  const colors =
    Array.isArray(car.availableColors) && car.availableColors.length > 0
      ? car.availableColors
      : car.color && car.color !== 'غير محدد'
        ? [car.color]
        : [];
  const visibleColors = colors.slice(0, 5);
  const extraColorsCount = Math.max(0, colors.length - visibleColors.length);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] transition-colors duration-200 hover:border-[#B84A27]/50 dark:hover:border-[#E0623A]/50">
      <Link to={`/cars/${car.id}`} className="relative block aspect-[4/3] overflow-hidden bg-[#EBEEF3] dark:bg-[#1E2633]">
        <img
          src={car.images?.[0] || '/images/hero-showroom.jpg'}
          alt={car.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
            isSold ? 'grayscale-[45%] opacity-85' : ''
          }`}
        />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <StatusBadge availability={car.availability} />
          <span className="rounded-full bg-[#121822]/75 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
            {car.condition}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-3">
          <div className="flex items-center justify-between gap-2 text-xs text-[#525D6E] dark:text-[#9BA6B8] mb-1">
            <span>{car.brand}</span>
            <span className="tabular-nums">{car.model}</span>
          </div>
          <Link to={`/cars/${car.id}`}>
            <h3 className="font-display text-base sm:text-lg font-bold text-[#121822] dark:text-[#F1F4F8] line-clamp-1 group-hover:text-[#B84A27] dark:group-hover:text-[#E0623A] transition-colors">
              {car.name}
            </h3>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F6F7F9] dark:bg-[#1E2633]/70 p-2.5 text-xs text-[#525D6E] dark:text-[#9BA6B8] mb-3">
          <div className="flex items-center gap-1.5 min-w-0">
            <Calendar className="w-3.5 h-3.5 shrink-0 text-[#B84A27] dark:text-[#E0623A]" />
            <span className="tabular-nums truncate">{car.year}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Gauge className="w-3.5 h-3.5 shrink-0 text-[#B84A27] dark:text-[#E0623A]" />
            <span className="tabular-nums truncate">{car.mileage === 0 ? 'زيرو' : formatMileage(car.mileage)}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Settings2 className="w-3.5 h-3.5 shrink-0 text-[#B84A27] dark:text-[#E0623A]" />
            <span className="truncate">{car.transmission}</span>
          </div>
        </div>

        {colors.length > 0 && (
          <div className="flex items-center justify-between gap-2 mb-3.5 px-1">
            <span className="text-[11px] font-semibold text-[#525D6E] dark:text-[#9BA6B8]">
              الألوان المتاحة:
            </span>
            <div className="flex items-center gap-1.5">
              {visibleColors.map((clr) => (
                <ColorSwatchDot key={clr} colorName={clr} size="sm" />
              ))}
              {extraColorsCount > 0 && (
                <span className="text-[11px] font-bold text-[#525D6E] dark:text-[#9BA6B8] tabular-nums">
                  +{extraColorsCount}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-3 border-t border-[#DDE2EA] dark:border-[#273142]">
          <div>
            <span className="block text-[11px] text-[#525D6E] dark:text-[#9BA6B8]">السعر</span>
            <span className="font-display text-lg font-extrabold text-[#121822] dark:text-[#F1F4F8] tabular-nums">
              {formatPrice(car.price)}
            </span>
          </div>

          <Link
            to={`/cars/${car.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#192A45] hover:bg-[#B84A27] dark:bg-[#2B4570] dark:hover:bg-[#E0623A] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors shrink-0"
          >
            <span>عرض التفاصيل</span>
            <ArrowUpLeft className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
