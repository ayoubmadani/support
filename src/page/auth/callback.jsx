import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { setToken } from '../../lib/auth';

export default function AuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get('token');
    const error = params.get('error');

    if (token) {
      setToken(token);
      navigate('/dashboard', { replace: true });
    } else {
      console.error('Auth failed:', error);
      navigate('/login?error=auth_failed', { replace: true });
    }
  }, [params, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
      <div className="w-10 h-10 border-4 border-gray-200 border-t-[#6B21A8] rounded-full animate-spin" />
      <p className="text-sm font-medium text-gray-500 animate-pulse">Verifying your account…</p>
    </div>
  );
}
