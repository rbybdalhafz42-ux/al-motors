import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import CarDetailsPage from './pages/CarDetailsPage';
import RequestCarPage from './pages/RequestCarPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ProtectedRoute from './components/admin/ProtectedRoute';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
      <h1 className="font-display text-4xl font-extrabold text-[#121822] dark:text-[#F1F4F8] tabular-nums">
        404
      </h1>
      <p className="text-base text-[#525D6E] dark:text-[#9BA6B8]">
        الصفحة التي تبحث عنها غير موجودة أو تم نقلها.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center rounded-xl bg-[#B84A27] dark:bg-[#E0623A] px-6 py-3 text-sm font-bold text-white"
      >
        العودة إلى الرئيسية
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-[#F6F7F9] dark:bg-[#0D1117] text-[#121822] dark:text-[#F1F4F8]">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/cars" element={<CatalogPage />} />
                <Route path="/cars/:id" element={<CarDetailsPage />} />
                <Route path="/request-car" element={<RequestCarPage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}
