import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  LogOut,
  CarFront,
  CheckCircle2,
  Clock,
  BadgeDollarSign,
  Inbox,
  Search,
  ExternalLink,
  AlertCircle,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { getCurrentAdmin, logout } from '../services/authService';
import {
  deleteCar,
  getCars,
  getShowroomStats,
  getSpecialRequests,
  updateCarStatus,
  updateSpecialRequestStatus,
} from '../services/carsService';
import { formatArabicDate, formatMileage, formatPrice } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import CarFormModal from '../components/admin/CarFormModal';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const admin = getCurrentAdmin();

  const [activeTab, setActiveTab] = useState('cars'); // 'cars' | 'requests'
  const [cars, setCars] = useState([]);
  const [stats, setStats] = useState({ total: 0, available: 0, reserved: 0, sold: 0 });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [carsData, statsData, requestsData] = await Promise.all([
        getCars({ sort: 'newest' }),
        getShowroomStats(),
        getSpecialRequests(),
      ]);
      setCars(carsData);
      setStats(statsData);
      setRequests(requestsData);
    } catch (err) {
      setError(err.message || 'تعذر تحميل بيانات لوحة التحكم.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const refreshStats = async () => {
    try {
      const s = await getShowroomStats();
      setStats(s);
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('تم تسجيل الخروج من لوحة الإدارة.', 'info');
    navigate('/admin/login', { replace: true });
  };

  const handleStatusChange = async (carId, nextStatus) => {
    try {
      const updated = await updateCarStatus(carId, nextStatus);
      setCars((prev) => prev.map((c) => (c.id === carId ? updated : c)));
      refreshStats();
      showToast('تم تحديث حالة السيارة.', 'success');
    } catch (err) {
      showToast(err.message || 'تعذر تحديث الحالة.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCar(deleteTarget.id);
      setCars((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      refreshStats();
      showToast('تم حذف السيارة من المعرض.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'تعذر حذف السيارة.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleRequestStatus = async (reqId, nextStatus) => {
    try {
      const updated = await updateSpecialRequestStatus(reqId, nextStatus);
      setRequests((prev) => prev.map((r) => (r.id === reqId ? updated : r)));
      showToast('تم تحديث حالة الطلب.', 'success');
    } catch (err) {
      showToast(err.message || 'تعذر تحديث الطلب.', 'error');
    }
  };

  const filteredCars = useMemo(() => {
    if (!searchQuery.trim()) return cars;
    const q = searchQuery.trim().toLowerCase();
    return cars.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.brand.toLowerCase().includes(q) ||
        c.model.toLowerCase().includes(q)
    );
  }, [cars, searchQuery]);

  const statCards = [
    { label: 'إجمالي السيارات', value: stats.total, icon: CarFront, color: 'text-[#192A45] dark:text-blue-400' },
    { label: 'السيارات المتاحة', value: stats.available, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'السيارات المحجوزة', value: stats.reserved, icon: Clock, color: 'text-amber-600 dark:text-amber-400' },
    { label: 'السيارات المباعة', value: stats.sold, icon: BadgeDollarSign, color: 'text-slate-600 dark:text-slate-400' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#121822] dark:text-[#F1F4F8]">
            لوحة تحكم المعرض
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#525D6E] dark:text-[#9BA6B8]">
            مرحباً {admin?.name || 'المسؤول'} — إدارة مخزون السيارات وطلبات العملاء
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEditingCar(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B84A27] hover:bg-[#9E3D1F] dark:bg-[#E0623A] dark:hover:bg-[#F0734B] px-4 py-2.5 text-sm font-bold text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة سيارة جديدة</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] px-4 py-2.5 text-sm font-semibold text-[#121822] dark:text-[#F1F4F8] hover:border-red-500/50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#525D6E] dark:text-[#9BA6B8]">{card.label}</span>
                <Icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#121822] dark:text-[#F1F4F8] tabular-nums">
                {card.value}
              </span>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#DDE2EA] dark:border-[#273142]">
        <button
          type="button"
          onClick={() => setActiveTab('cars')}
          className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${
            activeTab === 'cars'
              ? 'border-[#B84A27] text-[#B84A27] dark:border-[#E0623A] dark:text-[#E0623A]'
              : 'border-transparent text-[#525D6E] dark:text-[#9BA6B8] hover:text-[#121822] dark:hover:text-white'
          }`}
        >
          إدارة السيارات ({cars.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-colors ${
            activeTab === 'requests'
              ? 'border-[#B84A27] text-[#B84A27] dark:border-[#E0623A] dark:text-[#E0623A]'
              : 'border-transparent text-[#525D6E] dark:text-[#9BA6B8] hover:text-[#121822] dark:hover:text-white'
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>طلبات السيارات الخاصة ({requests.length})</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Cars Management Tab */}
      {activeTab === 'cars' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-[#525D6E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث في المخزون بالاسم أو الماركة..."
              className="w-full rounded-xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] pr-10 pl-4 py-2.5 text-sm text-[#121822] dark:text-[#F1F4F8] focus:border-[#B84A27] focus:outline-none"
            />
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-8 text-center text-sm text-[#525D6E]">
              جاري تحميل المخزون...
            </div>
          ) : filteredCars.length === 0 ? (
            <div className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-10 text-center">
              <p className="text-sm text-[#525D6E] dark:text-[#9BA6B8]">لا توجد سيارات مطابقة للبحث.</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-hidden rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24]">
                <table className="w-full text-sm text-right">
                  <thead className="bg-[#F6F7F9] dark:bg-[#1E2633] text-xs font-bold text-[#525D6E] dark:text-[#9BA6B8]">
                    <tr>
                      <th className="px-4 py-3.5">السيارة</th>
                      <th className="px-4 py-3.5">السنة / العداد</th>
                      <th className="px-4 py-3.5">السعر</th>
                      <th className="px-4 py-3.5">تغيير الحالة</th>
                      <th className="px-4 py-3.5 text-left">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDE2EA] dark:divide-[#273142]">
                    {filteredCars.map((car) => (
                      <tr key={car.id} className="hover:bg-[#F6F7F9]/50 dark:hover:bg-[#1E2633]/30">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={car.images?.[0] || '/images/hero-showroom.jpg'}
                              alt={car.name}
                              className="h-12 w-16 rounded-lg object-cover bg-[#EBEEF3]"
                            />
                            <div>
                              <Link
                                to={`/cars/${car.id}`}
                                className="font-bold text-[#121822] dark:text-[#F1F4F8] hover:text-[#B84A27] inline-flex items-center gap-1"
                              >
                                <span>{car.name}</span>
                                <ExternalLink className="w-3 h-3 opacity-60" />
                              </Link>
                              <p className="text-xs text-[#525D6E] dark:text-[#9BA6B8]">
                                {car.brand} • {car.condition} • {car.transmission}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 tabular-nums text-xs">
                          <span className="font-bold block">{car.year}</span>
                          <span className="text-[#525D6E] dark:text-[#9BA6B8]">{formatMileage(car.mileage)}</span>
                        </td>
                        <td className="px-4 py-3.5 font-bold tabular-nums text-[#121822] dark:text-[#F1F4F8]">
                          {formatPrice(car.price)}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <StatusBadge availability={car.availability} />
                            <select
                              aria-label={`تغيير حالة ${car.name}`}
                              value={car.availability}
                              onChange={(e) => handleStatusChange(car.id, e.target.value)}
                              className="rounded-lg border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] px-2.5 py-1.5 text-xs font-semibold"
                            >
                              <option value="available">متاحة</option>
                              <option value="reserved">محجوزة</option>
                              <option value="sold">تم البيع</option>
                            </select>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCar(car);
                                setModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE2EA] dark:border-[#273142] px-3 py-1.5 text-xs font-semibold hover:border-[#B84A27]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>تعديل</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(car)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 px-3 py-1.5 text-xs font-semibold hover:bg-red-500/10"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>حذف</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Cards */}
              <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredCars.map((car) => (
                  <div
                    key={car.id}
                    className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-4 space-y-3"
                  >
                    <div className="flex gap-3">
                      <img
                        src={car.images?.[0] || '/images/hero-showroom.jpg'}
                        alt={car.name}
                        className="h-18 w-24 rounded-xl object-cover shrink-0 bg-[#EBEEF3]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <StatusBadge availability={car.availability} />
                          <span className="text-xs text-[#525D6E] tabular-nums">{car.year}</span>
                        </div>
                        <h3 className="font-bold text-sm text-[#121822] dark:text-[#F1F4F8] truncate">{car.name}</h3>
                        <p className="text-sm font-extrabold text-[#B84A27] dark:text-[#E0623A] tabular-nums mt-0.5">
                          {formatPrice(car.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#DDE2EA] dark:border-[#273142]">
                      <select
                        value={car.availability}
                        onChange={(e) => handleStatusChange(car.id, e.target.value)}
                        className="rounded-lg border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="available">متاحة</option>
                        <option value="reserved">محجوزة</option>
                        <option value="sold">تم البيع</option>
                      </select>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCar(car);
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DDE2EA] dark:border-[#273142] px-3 py-1.5 text-xs font-semibold"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>تعديل</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(car)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 px-3 py-1.5 text-xs font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>حذف</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Special Requests Tab */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          {requests.length === 0 ? (
            <div className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-10 text-center">
              <p className="text-sm text-[#525D6E] dark:text-[#9BA6B8]">لا توجد طلبات سيارات خاصة حالياً.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#121822] dark:text-[#F1F4F8]">
                        {req.requestedCar}
                      </h3>
                      <p className="text-xs text-[#525D6E] dark:text-[#9BA6B8] mt-0.5">
                        العميل: <strong className="text-[#121822] dark:text-white">{req.customerName}</strong> •{' '}
                        {formatArabicDate(req.createdAt)}
                      </p>
                    </div>
                    <select
                      aria-label={`حالة طلب ${req.customerName}`}
                      value={req.status}
                      onChange={(e) => handleRequestStatus(req.id, e.target.value)}
                      className="rounded-lg border border-[#DDE2EA] dark:border-[#273142] bg-[#F6F7F9] dark:bg-[#0D1117] px-2.5 py-1.5 text-xs font-bold"
                    >
                      <option value="جديد">جديد</option>
                      <option value="قيد المتابعة">قيد المتابعة</option>
                      <option value="تم التنفيذ">تم التنفيذ</option>
                    </select>
                  </div>

                  <div className="rounded-xl bg-[#F6F7F9] dark:bg-[#0D1117] p-3 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[#525D6E] dark:text-[#9BA6B8]">الميزانية التقريبية:</span>
                      <span className="font-bold text-[#121822] dark:text-[#F1F4F8] tabular-nums">{req.budget}</span>
                    </div>
                    {req.notes && (
                      <p className="text-[#525D6E] dark:text-[#9BA6B8] pt-1 border-t border-[#DDE2EA] dark:border-[#273142]">
                        {req.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href={`tel:${req.phone}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDE2EA] dark:border-[#273142] py-2 text-xs font-semibold hover:border-[#B84A27]"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span dir="ltr" className="tabular-nums">{req.phone}</span>
                    </a>
                    <a
                      href={`https://wa.me/${req.phone.replace(/[^\d]/g, '').replace(/^0/, '20')}?text=${encodeURIComponent(
                        `مرحباً ${req.customerName}، نتواصل معك بخصوص طلبك لسيارة: ${req.requestedCar}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2 text-xs font-semibold text-white"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>واتساب العميل</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Car Modal */}
      <CarFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialCar={editingCar}
        onSaved={(savedCar, wasEdit) => {
          setCars((prev) =>
            wasEdit ? prev.map((c) => (c.id === savedCar.id ? savedCar : c)) : [savedCar, ...prev]
          );
          refreshStats();
        }}
      />

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] p-6 space-y-4">
            <h3 className="font-display text-lg font-extrabold text-[#121822] dark:text-[#F1F4F8]">
              تأكيد حذف السيارة
            </h3>
            <p className="text-sm text-[#525D6E] dark:text-[#9BA6B8]">
              هل أنت متأكد من حذف <strong className="text-[#121822] dark:text-white">{deleteTarget.name}</strong>؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-xl border border-[#DDE2EA] dark:border-[#273142] px-4 py-2 text-sm font-semibold"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-xl bg-red-600 hover:bg-red-700 px-5 py-2 text-sm font-bold text-white"
              >
                {deleting ? 'جاري الحذف...' : 'تأكيد الحذف'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
