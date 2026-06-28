import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useLang } from '../../i18n/LangContext';

function StatCard({ label, value, sub, color = 'purple', icon }) {
  const colors = {
    purple: 'bg-[#6B21A8]/10 text-[#6B21A8]',
    blue:   'bg-blue-50 text-blue-600',
    green:  'bg-emerald-50 text-emerald-600',
    orange: 'bg-orange-50 text-orange-600',
  };
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
      <p className="text-sm font-medium text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function TxBadge({ type, action, txLabels }) {
  const isIn = action === 'deposit';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${isIn ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
      {isIn ? '+' : '−'} {txLabels[type] ?? type}
    </span>
  );
}

export default function Dashboard() {
  const { t } = useLang();
  const [stats, setStats]  = useState(null);
  const [loading, setLoad] = useState(true);
  const [error, setError]  = useState(null);

  const txLabels = {
    top_up:            t('txTopUp'),
    plan_subscription: t('txPlan'),
    plan_upgrade:      t('txPlanUpgrade'),
    store_fee:         t('txStoreFee'),
    refund:            t('txRefund'),
    sell_theme:        t('txTheme'),
  };

  useEffect(() => {
    api.get('/support/stats')
      .then(setStats)
      .catch(e => setError(e.message))
      .finally(() => setLoad(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <svg className="w-6 h-6 animate-spin me-2" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        {t('loading')}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 sm:p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">{error}</div>
      </div>
    );
  }

  const fmt      = n => Number(n ?? 0).toLocaleString();
  const fmtMoney = n => `${Number(n ?? 0).toLocaleString()} DZD`;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{t('overviewTitle')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('overviewDesc')}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <StatCard
          label={t('walletBalance')}
          value={fmtMoney(stats?.balance)}
          color="purple"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>}
        />
        <StatCard
          label={t('myUsers')}
          value={fmt(stats?.myUsersCount)}
          sub={t('usersInList')}
          color="blue"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
        <StatCard
          label={t('totalSpent')}
          value={fmtMoney(stats?.totalSpent)}
          sub={t('onUserOps')}
          color="orange"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard
          label={t('totalReceived')}
          value={fmtMoney(stats?.totalReceived)}
          sub={t('chargedToWallet')}
          color="green"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" /></svg>}
        />
      </div>

      {/* Recent transactions */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">{t('recentTx')}</h2>

        {stats?.recentTransactions?.length === 0 ? (
          <p className="text-sm text-gray-400 italic text-center py-8">{t('noTx')}</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {stats?.recentTransactions?.map(tx => (
              <div key={tx.id} className="flex items-center justify-between py-3 gap-2 flex-wrap">
                <div className="flex items-center gap-3">
                  <TxBadge type={tx.type} action={tx.action} txLabels={txLabels} />
                </div>
                <span className={`text-sm font-semibold ${tx.action === 'deposit' ? 'text-emerald-600' : 'text-red-500'}`}>
                  {tx.action === 'deposit' ? '+' : '−'}{Number(tx.amount).toLocaleString()} DZD
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(tx.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
