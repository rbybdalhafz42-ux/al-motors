import { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { submitSpecialRequest } from '../../services/carsService';
import { useToast } from '../../context/ToastContext';

const INITIAL_FORM = {
  customerName: '',
  phone: '',
  requestedCar: '',
  budget: '',
  notes: '',
};

export default function SpecialRequestForm({ compact = false }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedItem, setSubmittedItem] = useState(null);
  const { showToast } = useToast();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setFormError('');

    try {
      const created = await submitSpecialRequest(form);
      setSubmittedItem(created);
      setForm(INITIAL_FORM);
      showToast('تم استلام طلبك بنجاح، سيتواصل معك فريق المبيعات قريباً.', 'success');
    } catch (err) {
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
      setFormError(err.message || 'تعذر إرسال الطلب. يرجى المحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedItem) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10 p-6 sm:p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-display text-xl font-bold text-[#121822] dark:text-[#F1F4F8]">
          تم تسجيل طلبك بنجاح
        </h3>
        <p className="text-sm text-[#525D6E] dark:text-[#9BA6B8] max-w-md mx-auto leading-relaxed">
          شكراً لك <strong className="text-[#121822] dark:text-white">{submittedItem.customerName}</strong>. سيقوم فريق المبيعات بالبحث عن{' '}
          <strong className="text-[#121822] dark:text-white">{submittedItem.requestedCar}</strong> والتواصل معك على الرقم{' '}
          <span className="tabular-nums font-semibold" dir="ltr">{submittedItem.phone}</span>.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedItem(null)}
          className="inline-flex items-center justify-center rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] px-5 py-2.5 text-sm font-semibold text-[#121822] dark:text-[#F1F4F8] hover:border-[#B84A27] transition-colors"
        >
          إرسال طلب آخر
        </button>
      </div>
    );
  }

  const inputBaseClass =
    'w-full rounded-xl border bg-[#F6F7F9] dark:bg-[#0D1117] px-4 py-3 text-sm text-[#121822] dark:text-[#F1F4F8] placeholder-[#525D6E]/70 dark:placeholder-[#9BA6B8]/60 focus:outline-none focus:ring-2 transition-all';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <div>
          <label htmlFor="req-customerName" className="block text-xs font-semibold text-[#121822] dark:text-[#F1F4F8] mb-1.5">
            الاسم الكامل <span className="text-[#B84A27] dark:text-[#E0623A]">*</span>
          </label>
          <input
            id="req-customerName"
            name="customerName"
            type="text"
            value={form.customerName}
            onChange={handleChange}
            placeholder="مثال: محمد أحمد علي"
            className={`${inputBaseClass} ${
              fieldErrors.customerName
                ? 'border-red-500 focus:ring-red-500/20'
                : 'border-[#DDE2EA] dark:border-[#273142] focus:border-[#B84A27] focus:ring-[#B84A27]/20'
            }`}
          />
          {fieldErrors.customerName && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.customerName}</p>
          )}
        </div>

        <div>
          <label htmlFor="req-phone" className="block text-xs font-semibold text-[#121822] dark:text-[#F1F4F8] mb-1.5">
            رقم الهاتف / واتساب <span className="text-[#B84A27] dark:text-[#E0623A]">*</span>
          </label>
          <input
            id="req-phone"
            name="phone"
            type="tel"
            dir="ltr"
            value={form.phone}
            onChange={handleChange}
            placeholder="01012345678"
            className={`${inputBaseClass} text-right tabular-nums ${
              fieldErrors.phone
                ? 'border-red-500 focus:ring-red-500/20'
                : 'border-[#DDE2EA] dark:border-[#273142] focus:border-[#B84A27] focus:ring-[#B84A27]/20'
            }`}
          />
          {fieldErrors.phone && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.phone}</p>
          )}
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <div>
          <label htmlFor="req-requestedCar" className="block text-xs font-semibold text-[#121822] dark:text-[#F1F4F8] mb-1.5">
            السيارة والموديل المطلوب <span className="text-[#B84A27] dark:text-[#E0623A]">*</span>
          </label>
          <input
            id="req-requestedCar"
            name="requestedCar"
            type="text"
            value={form.requestedCar}
            onChange={handleChange}
            placeholder="مثال: مرسيدس GLC 300 موديل 2023"
            className={`${inputBaseClass} ${
              fieldErrors.requestedCar
                ? 'border-red-500 focus:ring-red-500/20'
                : 'border-[#DDE2EA] dark:border-[#273142] focus:border-[#B84A27] focus:ring-[#B84A27]/20'
            }`}
          />
          {fieldErrors.requestedCar && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.requestedCar}</p>
          )}
        </div>

        <div>
          <label htmlFor="req-budget" className="block text-xs font-semibold text-[#121822] dark:text-[#F1F4F8] mb-1.5">
            الميزانية التقريبية <span className="text-[#B84A27] dark:text-[#E0623A]">*</span>
          </label>
          <input
            id="req-budget"
            name="budget"
            type="text"
            value={form.budget}
            onChange={handleChange}
            placeholder="مثال: 2,500,000 - 3,000,000 ج.م"
            className={`${inputBaseClass} ${
              fieldErrors.budget
                ? 'border-red-500 focus:ring-red-500/20'
                : 'border-[#DDE2EA] dark:border-[#273142] focus:border-[#B84A27] focus:ring-[#B84A27]/20'
            }`}
          />
          {fieldErrors.budget && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.budget}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="req-notes" className="block text-xs font-semibold text-[#121822] dark:text-[#F1F4F8] mb-1.5">
          مواصفات إضافية (اختياري)
        </label>
        <textarea
          id="req-notes"
          name="notes"
          rows={compact ? 2 : 3}
          value={form.notes}
          onChange={handleChange}
          placeholder="مثال: اللون المفضل، الحد الأقصى للكيلومترات، أو الرغبة في التقسيط..."
          className={`${inputBaseClass} border-[#DDE2EA] dark:border-[#273142] focus:border-[#B84A27] focus:ring-[#B84A27]/20`}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#B84A27] hover:bg-[#9E3D1F] dark:bg-[#E0623A] dark:hover:bg-[#F0734B] disabled:opacity-60 px-6 py-3 text-sm font-bold text-white transition-colors"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>جاري إرسال الطلب...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>إرسال طلب السيارة</span>
          </>
        )}
      </button>
    </form>
  );
}
