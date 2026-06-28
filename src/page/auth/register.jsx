import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLang } from '../../i18n/LangContext';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:7000';

export default function Register() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res  = await fetch(`${BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      if (data.success) {
        navigate(`/auth/otp?email=${encodeURIComponent(form.email)}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1 className="text-xl font-bold text-gray-900 text-center mb-1">{t('createAccount')}</h1>
      <p className="text-sm text-gray-400 text-center mb-5">{t('startJourney')}</p>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-medium rounded-xl text-center">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5">{t('fullName')}</label>
          <input type="text" name="username" placeholder={t('namePlaceholder')} value={form.username} onChange={handleChange} required
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5">{t('emailLabel')}</label>
          <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5">{t('passwordLabel')}</label>
          <input type="password" name="password" placeholder={t('minChars')} value={form.password} onChange={handleChange} required minLength={8}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors" />
        </div>
        <button type="submit" disabled={loading}
          className="w-full py-2.5 rounded-xl bg-[#6B21A8] hover:bg-[#581c87] text-white font-semibold text-sm transition-colors disabled:opacity-60 cursor-pointer mt-1 flex items-center justify-center gap-2">
          {loading && <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>}
          {loading ? t('creatingAccount') : t('createAccount')}
        </button>
      </form>

      <p className="text-center text-xs text-gray-400 mt-5">
        {t('alreadyAccount')}{' '}
        <Link to="/login" className="text-[#6B21A8] font-semibold hover:underline">{t('signIn')}</Link>
      </p>
    </>
  );
}
