import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { isMockMode, ENV } from '../config/env';
import { isAuthenticated, login } from '../services/authService';
import { useToast } from '../context/ToastContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated()) {
    return <Navigate to="/admin" replace />;
  }

  const from = location.state?.from || '/admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { user } = await login({ email, password });
      showToast(`مرحباً ${user.name || 'بك'} في لوحة تحكم ${ENV.SHOWROOM_NAME}.`, 'success');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'تعذر تسجيل الدخول.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('admin@alashram-cars.com');
    setPassword('Admin@2026');
    setError('');
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-20">
      <div className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#192A45] dark:bg-[#2B4570] text-white">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#121822] dark:text-[#F1F4F8]">
            دخول لوحة الإدارة
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#525D6E] dark:text-[#9BA6B8]">
            بوابة إدارة المخزون والطلبات — {ENV.SHOWROOM_NAME}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs sm:text-sm text-red-700 dark:text-red-300"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#121822] dark:text-[#F1F4F8] mb-1.5">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#525D6E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-email"
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@alashram-cars.com"
                className="w-full rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] pr-10 pl-4 py-3 text-sm text-left text-[#121822] dark:text-[#F1F4F8] focus:border-[#B84A27] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-[#121822] dark:text-[#F1F4F8] mb-1.5">
              كلمة المرور
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#525D6E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-password"
                type={showPass ? 'text' : 'password'}
                dir="ltr"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] pr-10 pl-10 py-3 text-sm text-left text-[#121822] dark:text-[#F1F4F8] focus:border-[#B84A27] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#525D6E] hover:text-[#121822] dark:hover:text-white"
                aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#B84A27] hover:bg-[#9E3D1F] dark:bg-[#E0623A] dark:hover:bg-[#F0734B] disabled:opacity-60 px-5 py-3 text-sm font-bold text-white transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري التحقق...</span>
              </>
            ) : (
              <span>تسجيل الدخول</span>
            )}
          </button>
        </form>

        {isMockMode() && (
          <div className="mt-5 rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] p-3.5 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#121822] dark:text-[#F1F4F8]">بيانات التجربة (وضع Mock):</span>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="font-bold text-[#B84A27] dark:text-[#E0623A] hover:underline"
              >
                تعبئة تلقائية
              </button>
            </div>
            <p className="text-[#525D6E] dark:text-[#9BA6B8]" dir="ltr">
              Email: <code>admin@alashram-cars.com</code>
              <br />
              Password: <code>Admin@2026</code>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
