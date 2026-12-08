import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { formatPrice } from '../../utils/formatters';

export default function InstallmentCalculator({ price }) {
  const [downPaymentPercent, setDownPaymentPercent] = useState(30);
  const [months, setMonths] = useState(36);
  const [annualRate, setAnnualRate] = useState(14);

  const calculation = useMemo(() => {
    const carPrice = Number(price) || 0;
    const downPayment = Math.round((carPrice * downPaymentPercent) / 100);
    const financedAmount = Math.max(0, carPrice - downPayment);
    const years = months / 12;
    const totalInterest = financedAmount * (annualRate / 100) * years;
    const totalPayable = financedAmount + totalInterest;
    const monthlyInstallment = months > 0 ? Math.round(totalPayable / months) : 0;

    return {
      downPayment,
      financedAmount,
      monthlyInstallment,
    };
  }, [price, downPaymentPercent, months, annualRate]);

  return (
    <section className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-5 sm:p-6">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B84A27]/10 dark:bg-[#E0623A]/15 text-[#B84A27] dark:text-[#E0623A]">
          <Calculator className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-[#121822] dark:text-[#F1F4F8]">
            حاسبة التقسيط التقديرية
          </h2>
          <p className="text-xs text-[#525D6E] dark:text-[#9BA6B8]">
            احسب قيمة القسط الشهري التقريبي وفق المقدم ومدة السداد
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span className="text-[#525D6E] dark:text-[#9BA6B8]">نسبة المقدم</span>
            <span className="text-[#121822] dark:text-[#F1F4F8] tabular-nums">
              {downPaymentPercent}% ({formatPrice(calculation.downPayment)})
            </span>
          </div>
          <input
            type="range"
            min={20}
            max={70}
            step={5}
            value={downPaymentPercent}
            onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
            className="w-full accent-[#B84A27] dark:accent-[#E0623A] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[#525D6E] dark:text-[#9BA6B8] tabular-nums">
            <span>20%</span>
            <span>45%</span>
            <span>70%</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="calc-months" className="block text-xs font-semibold text-[#525D6E] dark:text-[#9BA6B8] mb-1.5">
              مدة السداد
            </label>
            <select
              id="calc-months"
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] px-3 py-2.5 text-sm font-medium text-[#121822] dark:text-[#F1F4F8] focus:border-[#B84A27] focus:outline-none"
            >
              <option value={12}>12 شهر (سنة)</option>
              <option value={24}>24 شهر (سنتان)</option>
              <option value={36}>36 شهر (3 سنوات)</option>
              <option value={48}>48 شهر (4 سنوات)</option>
              <option value={60}>60 شهر (5 سنوات)</option>
            </select>
          </div>

          <div>
            <label htmlFor="calc-rate" className="block text-xs font-semibold text-[#525D6E] dark:text-[#9BA6B8] mb-1.5">
              معدل العائد السنوي (%)
            </label>
            <input
              id="calc-rate"
              type="number"
              min={0}
              max={40}
              step={0.5}
              value={annualRate}
              onChange={(e) => setAnnualRate(Math.max(0, Math.min(40, Number(e.target.value))))}
              className="w-full rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] px-3 py-2.5 text-sm font-medium tabular-nums text-[#121822] dark:text-[#F1F4F8] focus:border-[#B84A27] focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl bg-[#192A45] dark:bg-[#0D1117] border border-[#273142]/40 p-4 text-white">
          <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
            <span>المبلغ الممول</span>
            <span className="tabular-nums font-semibold">{formatPrice(calculation.financedAmount)}</span>
          </div>
          <div className="flex items-baseline justify-between pt-2 border-t border-white/10">
            <span className="text-sm font-semibold">القسط الشهري التقديري</span>
            <span className="font-display text-xl sm:text-2xl font-extrabold text-[#E0623A] tabular-nums">
              {formatPrice(calculation.monthlyInstallment)}
            </span>
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-[#525D6E] dark:text-[#9BA6B8]">
          * الأرقام استرشادية وتختلف حسب جهة التمويل والبرنامج التمويلي المختار.
        </p>
      </div>
    </section>
  );
}
