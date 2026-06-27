import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Cookies from 'js-cookie';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:7000';

export default function NewPassword() {
  const navigate  = useNavigate();
  const [params]  = useSearchParams();
  const email     = params.get('email') || '';

  const [password, setPassword]         = useState('');
  const [confirm, setConfirm]           = useState('');
  const [showPass, setShowPass]         = useState(false);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (password !== confirm) { setError("Passwords don't match"); return; }

    const otp = Cookies.get('otp');
    if (!otp) { setError('Session expired. Please request a new code.'); navigate('/auth/forgot-password'); return; }

    setLoading(true);
    setError('');
    try {
      const res  = await fetch(`${BASE}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, otp: +otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to reset password');
      Cookies.remove('otp');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const strong = password.length >= 8;
  const match  = confirm.length > 0 && password === confirm;

  return (
    <>
      <div className="flex justify-center mb-5">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
          <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
          </svg>
        </div>
      </div>

      <h1 className="text-xl font-bold text-gray-900 text-center mb-1">Set new password</h1>
      <p className="text-sm text-gray-400 text-center mb-5">Choose a strong password for your account</p>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-medium rounded-xl text-center">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5">New password</label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="Min. 8 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required minLength={8}
              className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors"
            />
            <button type="button" onClick={() => setShowPass(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
              {showPass
                ? <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                : <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              }
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5">Confirm password</label>
          <input
            type="password"
            placeholder="Repeat password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            required
            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-1 transition-colors
              ${confirm.length > 0
                ? match ? 'border-emerald-400 focus:border-emerald-400 focus:ring-emerald-400' : 'border-red-300 focus:border-red-400 focus:ring-red-400'
                : 'border-gray-200 focus:border-[#6B21A8] focus:ring-[#6B21A8]'}`}
          />
        </div>

        {/* Strength hint */}
        <div className="flex gap-1.5 items-center text-xs">
          <div className={`flex-1 h-1 rounded-full transition-colors ${password.length === 0 ? 'bg-gray-100' : password.length < 8 ? 'bg-red-300' : 'bg-emerald-400'}`} />
          <span className={`font-medium ${!password ? 'text-gray-300' : strong ? 'text-emerald-500' : 'text-red-400'}`}>
            {!password ? 'Type a password' : strong ? 'Strong' : 'Too short'}
          </span>
        </div>

        <button type="submit" disabled={loading || !strong || !match}
          className="w-full py-2.5 rounded-xl bg-[#6B21A8] hover:bg-[#581c87] text-white font-semibold text-sm transition-colors disabled:opacity-60 cursor-pointer mt-1 flex items-center justify-center gap-2">
          {loading && <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>}
          {loading ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </>
  );
}
