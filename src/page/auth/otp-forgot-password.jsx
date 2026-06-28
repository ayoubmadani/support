import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Cookies from 'js-cookie';
import { useLang } from '../../i18n/LangContext';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:7000';
const LEN = 5;

export default function OtpForgotPassword() {
  const { t } = useLang();
  const navigate  = useNavigate();
  const [params]  = useSearchParams();
  const email     = params.get('email') || '';

  const [digits, setDigits]   = useState(Array(LEN).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [resent, setResent]   = useState(false);
  const refs = useRef([]);

  useEffect(() => { refs.current[0]?.focus(); }, []);

  function handleChange(val, i) {
    if (!/^\d?$/.test(val)) return;
    const next = [...digits];
    next[i] = val;
    setDigits(next);
    if (val && i < LEN - 1) refs.current[i + 1]?.focus();
  }

  function handleKeyDown(e, i) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LEN);
    const next = Array(LEN).fill('');
    pasted.split('').forEach((c, i) => { next[i] = c; });
    setDigits(next);
    refs.current[Math.min(pasted.length, LEN - 1)]?.focus();
  }

  const isComplete = digits.every(d => d !== '');

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const otpString = digits.join('');
    try {
      const res  = await fetch(`${BASE}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: +otpString }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Verification failed');
      if (data.success) {
        Cookies.set('otp', otpString, {
          expires: new Date(Date.now() + 10 * 60 * 1000),
          sameSite: 'strict',
        });
        navigate(`/auth/new-password?email=${encodeURIComponent(email)}`);
      }
    } catch (err) {
      setError(err.message);
      setDigits(Array(LEN).fill(''));
      refs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    try {
      await fetch(`${BASE}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      setResent(true);
      setTimeout(() => setResent(false), 4000);
    } catch {}
  }

  return (
    <>
      <div className="flex justify-center mb-5">
        <div className="w-12 h-12 rounded-2xl bg-[#6B21A8]/10 flex items-center justify-center">
          <svg className="w-6 h-6 text-[#6B21A8]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
        </div>
      </div>

      <h1 className="text-xl font-bold text-gray-900 text-center mb-1">{t('enterVerificationCode')}</h1>
      <p className="text-sm text-gray-400 text-center mb-5">
        {t('codeSentTo')}<br />
        <span className="font-medium text-gray-600">{email}</span>
      </p>

      {error  && <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-medium rounded-xl text-center">{error}</div>}
      {resent && <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-medium rounded-xl text-center">{t('codeResent')}</div>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex justify-center gap-2.5" dir="ltr" onPaste={handlePaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={el => refs.current[i] = el}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={e => handleChange(e.target.value, i)}
              onKeyDown={e => handleKeyDown(e, i)}
              className="w-11 h-13 text-center text-xl font-bold border-2 border-gray-200 rounded-xl focus:border-[#6B21A8] focus:ring-2 focus:ring-[#6B21A8]/20 outline-none transition-all text-gray-900"
            />
          ))}
        </div>

        <button type="submit" disabled={!isComplete || loading}
          className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer
            ${isComplete && !loading ? 'bg-[#6B21A8] hover:bg-[#581c87] text-white' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
          {loading && <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>}
          {loading ? t('verifying') : t('verifyCode')}
        </button>
      </form>

      <div className="text-center mt-5 space-y-2">
        <button type="button" onClick={handleResend}
          className="text-xs text-[#6B21A8] font-semibold hover:underline flex items-center gap-1.5 mx-auto">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          {t('resendCode')}
        </button>
        <Link to="/auth/forgot-password" className="block text-xs text-gray-400 hover:text-gray-600">{t('tryDifferentEmail')}</Link>
      </div>
    </>
  );
}
