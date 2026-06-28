import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { clearToken } from '../lib/auth';
import { api } from '../lib/api';
import { useLang, LangSwitcher } from '../i18n/LangContext';

function NavItems({ onNavigate }) {
  const { t } = useLang();

  const nav = [
    {
      to: '/dashboard',
      labelKey: 'overview',
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      to: '/dashboard/my-users',
      labelKey: 'myUsers',
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      to: '/dashboard/topup',
      labelKey: 'topUp',
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
    },
    {
      to: '/dashboard/plan',
      labelKey: 'assignPlan',
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      to: '/dashboard/theme',
      labelKey: 'buyTheme',
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
      ),
    },
    {
      to: '/dashboard/stores',
      labelKey: 'myStores',
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
  ];

  return (
    <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
      {nav.map(({ to, labelKey, icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/dashboard'}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              isActive
                ? 'bg-[#6B21A8]/10 text-[#6B21A8]'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            }`
          }
        >
          {icon}
          {t(labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}

/* ─── Wallet Widget ──────────────────────────────────────────── */

function WalletWidget() {
  const { t } = useLang();
  const [balance, setBalance] = useState(null);
  const [amount, setAmount]   = useState('');
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  useEffect(() => {
    api.get('/payment/balance')
      .then(d => setBalance(Number(d.balance ?? 0)))
      .catch(() => setBalance(0));
  }, []);

  async function topUp(e) {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num < 1) { setError(t('minimum1Dzd')); return; }
    setLoading(true);
    setError('');
    try {
      const { checkoutUrl } = await api.post('/payment/top-up', { amount: num });
      window.location.href = checkoutUrl;
    } catch (err) {
      setError(err.message || t('failedSession'));
      setLoading(false);
    }
  }

  return (
    <div className="px-3 pb-3">
      <div className="bg-[#6B21A8]/5 border border-[#6B21A8]/15 rounded-2xl p-3.5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-gray-400 leading-none mb-1">{t('myWallet')}</p>
            <p className="text-base font-bold text-gray-900">
              {balance === null
                ? <span className="inline-block w-16 h-4 bg-gray-200 rounded animate-pulse" />
                : `${Number(balance).toLocaleString()} DZD`}
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-[#6B21A8]/10 text-[#6B21A8] flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
        </div>

        {!open ? (
          <button
            onClick={() => setOpen(true)}
            className="w-full py-2 rounded-xl bg-[#6B21A8] hover:bg-[#581c87] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {t('addFunds')}
          </button>
        ) : (
          <form onSubmit={topUp} className="space-y-2">
            <input
              type="number"
              min="1"
              placeholder={t('amountDzd')}
              value={amount}
              onChange={e => { setAmount(e.target.value); setError(''); }}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors"
              autoFocus
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2 rounded-xl bg-[#6B21A8] hover:bg-[#581c87] text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? '…' : t('pay')}
              </button>
              <button
                type="button"
                onClick={() => { setOpen(false); setAmount(''); setError(''); }}
                className="flex-1 py-2 rounded-xl border border-gray-200 text-xs font-medium text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                {t('cancel')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ─── Sidebar ────────────────────────────────────────────────── */

function Sidebar({ open, onClose }) {
  const { t, isRTL } = useLang();
  const navigate = useNavigate();

  function logout() {
    clearToken();
    navigate('/login', { replace: true });
  }

  return (
    <aside
      className={`fixed md:static inset-y-0 inset-s-0 z-40 w-60 shrink-0 bg-white border-e border-gray-100 flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
        open ? 'translate-x-0' : isRTL ? 'max-md:translate-x-full' : 'max-md:-translate-x-full'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-100">
        <div className="w-9 h-9 bg-[#F0EEF4] rounded-xl flex items-center justify-center shrink-0">
          <span className="text-sm font-bold text-[#6B21A8]">MD</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 leading-none">{t('appName')}</p>
          <p className="text-xs text-gray-400 mt-0.5">{t('adminPanel')}</p>
        </div>
        {/* Close button on mobile */}
        <button
          type="button"
          onClick={onClose}
          className="md:hidden w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors shrink-0 cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Nav */}
      <NavItems onNavigate={onClose} />

      {/* Wallet */}
      <WalletWidget />

      {/* Language switcher */}
      <div className="px-3 pb-3">
        <LangSwitcher className="w-full justify-center" />
      </div>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-gray-100">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
        >
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          {t('signOut')}
        </button>
      </div>
    </aside>
  );
}

/* ─── Layout ─────────────────────────────────────────────────── */

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { t } = useLang();

  // Close sidebar on navigation
  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  // Lock body scroll when sidebar open on mobile
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 z-30 md:hidden transition-opacity duration-200 ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      />

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shrink-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[#F0EEF4] rounded-lg flex items-center justify-center">
              <span className="text-xs font-bold text-[#6B21A8]">MD</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">{t('appName')}</span>
          </div>

          <LangSwitcher />
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
