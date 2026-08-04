import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import UserPicker from '../../components/UserPicker';
import { useLang } from '../../i18n/LangContext';

function Toast({ msg, ok, onClose }) {
  return (
    <div className={`fixed bottom-6 inset-e-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${ok ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
      {ok
        ? <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
        : <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>}
      {msg}
      <button type="button" onClick={onClose} className="ms-1 opacity-70 hover:opacity-100">✕</button>
    </div>
  );
}

export default function AssignPlan() {
  const { t } = useLang();
  const [selected, setSelected]   = useState(null);
  const [plans, setPlans]         = useState([]);
  const [planId, setPlanId]       = useState('');
  const [interval, setInterval]   = useState('month');
  const [days, setDays]           = useState('');
  const [loading, setLoading]     = useState(false);
  const [toast, setToast]         = useState(null);
  const [currentSub, setCurrentSub] = useState(null);
  const [subLoading, setSubLoading] = useState(false);
  const [couponCode, setCouponCode]       = useState('');
  const [couponPreview, setCouponPreview] = useState(null);
  const [couponError, setCouponError]     = useState('');
  const [couponChecking, setCouponChecking] = useState(false);

  useEffect(() => {
    api.get('/plans?active=true')
      .then(d => setPlans(Array.isArray(d) ? d : d.data ?? []))
      .catch(() => {});
  }, []);

  // جلب الاشتراك الحالي للمستخدم المختار
  useEffect(() => {
    if (!selected) { setCurrentSub(null); return; }
    setSubLoading(true);
    api.get(`/support/users/${selected.id}/subscription`)
      .then(d => setCurrentSub(d))
      .catch(() => setCurrentSub(null))
      .finally(() => setSubLoading(false));
  }, [selected]);

  const selectedPlan = plans.find(p => p.id === planId);

  const newPrice = selectedPlan
    ? (interval === 'year' ? Number(selectedPlan.yearlyPrice) : Number(selectedPlan.monthlyPrice))
    : null;

  // حساب الـ credit والسعر النهائي
  const credit = (currentSub?.hasActivePlan && newPrice != null) ? currentSub.credit : 0;
  const finalPrice = newPrice != null ? Math.max(0, newPrice - credit) : null;

  // هل الخطة الجديدة أرخص من الحالية؟
  const isDowngrade = currentSub?.hasActivePlan && newPrice != null && currentSub.price > newPrice;
  // هل الـ credit يغطي السعر كاملاً؟
  const isFreeUpgrade = !isDowngrade && newPrice != null && credit >= newPrice;

  // معاينة كود الخصم — يُطبَّق على السعر بعد خصم الـ credit
  useEffect(() => {
    if (!couponCode.trim() || finalPrice == null || finalPrice <= 0) {
      setCouponPreview(null); setCouponError('');
      return;
    }
    const timer = setTimeout(async () => {
      setCouponChecking(true);
      setCouponError('');
      try {
        const res = await api.post('/coupons/validate', { code: couponCode.trim(), scope: 'plan', basePrice: finalPrice });
        setCouponPreview(res);
      } catch (err) {
        setCouponPreview(null);
        setCouponError(err.message);
      } finally {
        setCouponChecking(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [couponCode, finalPrice]);

  const payable = couponPreview?.finalPrice ?? finalPrice;

  async function submit(e) {
    e.preventDefault();
    if (!selected || !planId) return;
    setLoading(true);
    try {
      const body = { userId: selected.id, planId, interval };
      if (days) body.days = Number(days);
      if (couponCode.trim()) body.couponCode = couponCode.trim();
      const res = await api.post('/support/users/plan', body);
      setToast({ msg: res.message ?? 'Plan assigned', ok: true });
      setPlanId(''); setDays(''); setCouponCode(''); setCouponPreview(null);
      // أعد جلب الاشتراك الحالي بعد النجاح
      const d = await api.get(`/support/users/${selected.id}/subscription`).catch(() => null);
      setCurrentSub(d);
    } catch (err) {
      setToast({ msg: err.message, ok: false });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{t('assignPlanTitle')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('assignPlanDesc')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-3xl">
        <UserPicker selected={selected} onSelect={setSelected} />

        <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#6B21A8]/10 text-[#6B21A8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">{t('planDetails')}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{t('planDetailsDesc')}</p>
            </div>
          </div>

          {/* المستخدم المختار */}
          {selected && (
            <div className="flex items-center gap-2 bg-[#6B21A8]/5 border border-[#6B21A8]/15 rounded-xl px-4 py-3 mb-4">
              <div className="w-7 h-7 rounded-full bg-[#6B21A8]/15 text-[#6B21A8] flex items-center justify-center text-xs font-semibold shrink-0">
                {selected.username?.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{selected.username}</p>
                <p className="text-xs text-gray-400 truncate">{selected.email}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          )}

          {/* الاشتراك الحالي */}
          {selected && (
            subLoading ? (
              <div className="h-10 bg-gray-100 rounded-xl animate-pulse mb-4" />
            ) : currentSub?.hasActivePlan ? (
              <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5 mb-4">
                <svg className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="text-xs text-blue-700">
                  <p className="font-medium">{t('currentPlan') || 'Current plan'}: {currentSub.planName}</p>
                  {currentSub.isFree ? (
                    <p>{t('freePlanNoExpiry')}</p>
                  ) : (
                    <p>{t('remainingDays') || 'Remaining'}: {currentSub.remainingDays} {t('days') || 'days'} · {t('credit') || 'Credit'}: <span className="font-semibold">{currentSub.credit.toLocaleString()} DZD</span></p>
                  )}
                </div>
              </div>
            ) : null
          )}

          {/* تحذير downgrade */}
          {isDowngrade && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5 mb-4">
              <svg className="w-4 h-4 text-red-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
              <p className="text-xs text-red-700">{t('downgradeWarning') || 'Cannot assign a cheaper plan than the user\'s current plan.'}</p>
            </div>
          )}

          {/* تحذير credit يغطي السعر */}
          {isFreeUpgrade && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5 mb-4">
              <svg className="w-4 h-4 text-red-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
              <p className="text-xs text-red-700">
                {t('freeUpgradeWarning') || `Upgrade not allowed: remaining credit (${credit.toLocaleString()} DZD) covers the full cost.`}
              </p>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">{t('planLabel')}</label>
              <select
                value={planId}
                onChange={e => setPlanId(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors bg-white"
              >
                <option value="">{t('choosePlan')}</option>
                {plans.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">{t('billingInterval')}</label>
              <select
                value={interval}
                onChange={e => setInterval(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors bg-white"
              >
                <option value="month">{t('monthly')}</option>
                <option value="year">{t('yearly')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">{t('customDays')}</label>
              <input
                type="number"
                min="1"
                placeholder={t('leaveBlank')}
                value={days}
                onChange={e => setDays(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors"
              />
            </div>

            {/* كود الخصم */}
            {finalPrice != null && finalPrice > 0 && (
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">{t('couponCodeLabel')}</label>
                <input
                  type="text"
                  placeholder={t('couponPlaceholder')}
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors uppercase"
                />
                {couponChecking && <p className="text-xs text-gray-400 mt-1">{t('checkingCoupon')}</p>}
                {!couponChecking && couponError && <p className="text-xs text-red-500 mt-1">{couponError}</p>}
                {!couponChecking && couponPreview && <p className="text-xs text-emerald-600 mt-1">{t('couponApplied')}</p>}
              </div>
            )}

            {/* ملخص السعر */}
            {finalPrice != null && (
              <div className="bg-gray-50 rounded-xl px-4 py-3 space-y-1.5">
                {credit > 0 && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{t('planPrice') || 'Plan price'}</span>
                      <span className="text-xs text-gray-500 line-through">{newPrice.toLocaleString()} DZD</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-emerald-600">{t('remainingCredit') || 'Remaining credit'}</span>
                      <span className="text-xs font-medium text-emerald-600">−{credit.toLocaleString()} DZD</span>
                    </div>
                    <div className="border-t border-gray-200 pt-1.5" />
                  </>
                )}
                {couponPreview && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-600">{t('discount')}</span>
                    <span className="text-xs font-medium text-emerald-600">−{couponPreview.discountAmount.toLocaleString()} DZD</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{t('costFromWallet')}</span>
                  <span className="text-sm font-bold text-[#6B21A8]">{payable.toLocaleString()} DZD</span>
                </div>
              </div>
            )}

            {!selected && (
              <p className="text-xs text-gray-400 italic">{t('selectUserToContinue')}</p>
            )}

            <button
              type="submit"
              disabled={!selected || !planId || loading || isDowngrade || isFreeUpgrade}
              className="w-full py-2.5 rounded-xl bg-[#6B21A8] hover:bg-[#581c87] text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? t('processing') : t('assignPlanBtn')}
            </button>
          </form>
        </div>
      </div>

      {toast && <Toast msg={toast.msg} ok={toast.ok} onClose={() => setToast(null)} />}
    </div>
  );
}
