import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { isAuthenticated, verifySession } from '../../services/authService';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(() => isAuthenticated());

  useEffect(() => {
    let active = true;
    verifySession()
      .then((user) => {
        if (active) {
          setAllowed(Boolean(user));
        }
      })
      .catch(() => {
        if (active) {
          setAllowed(false);
        }
      })
      .finally(() => {
        if (active) {
          setChecking(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (checking) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#525D6E] dark:text-[#9BA6B8]">
          <Loader2 className="w-5 h-5 animate-spin text-[#B84A27] dark:text-[#E0623A]" />
          <span>جاري التحقق من جلسة المسؤول...</span>
        </div>
      </div>
    );
  }

  if (!allowed) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
