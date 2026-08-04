import { Navigate } from 'react-router-dom';
import { isLoggedIn, isSupport, clearToken } from '../lib/auth';
import { useLang } from '../i18n/LangContext';

function AccessDenied() {
  const { t } = useLang();

  function signOut() {
    clearToken();
    window.location.href = '/login';
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-3 p-4 text-center">
      <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
      <p className="text-sm font-semibold text-gray-900">{t('accessDenied')}</p>
      <p className="text-xs text-gray-400 max-w-xs">{t('accessDeniedDesc')}</p>
      <button
        type="button"
        onClick={signOut}
        className="mt-2 text-sm text-[#6B21A8] font-semibold hover:underline cursor-pointer"
      >
        {t('signOut')}
      </button>
    </div>
  );
}

export default function ProtectedRoute({ children }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  if (!isSupport()) return <AccessDenied />;
  return children;
}
