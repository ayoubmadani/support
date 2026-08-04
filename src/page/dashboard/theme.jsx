import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import UserPicker from '../../components/UserPicker';
import ThemePicker from '../../components/ThemePicker';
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

export default function BuyTheme() {
  const { t } = useLang();
  const [selected, setSelected]           = useState(null);
  const [themes, setThemes]               = useState([]);
  const [themesLoading, setThemesLoading] = useState(true);
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [loading, setLoading]             = useState(false);
  const [toast, setToast]                 = useState(null);
  const [couponCode, setCouponCode]       = useState('');
  const [couponPreview, setCouponPreview] = useState(null);
  const [couponError, setCouponError]     = useState('');
  const [couponChecking, setCouponChecking] = useState(false);

  useEffect(() => {
    api.get('/admin/themes?limit=200')
      .then(d => setThemes(d.data ?? d.themes ?? d ?? []))
      .catch(() => {})
      .finally(() => setThemesLoading(false));
  }, []);

  const basePrice = selectedTheme ? Number(selectedTheme.price) : null;

  // معاينة كود الخصم
  useEffect(() => {
    if (!couponCode.trim() || !basePrice || basePrice <= 0) {
      setCouponPreview(null); setCouponError('');
      return;
    }
    const timer = setTimeout(async () => {
      setCouponChecking(true);
      setCouponError('');
      try {
        const res = await api.post('/coupons/validate', { code: couponCode.trim(), scope: 'theme', basePrice });
        setCouponPreview(res);
      } catch (err) {
        setCouponPreview(null);
        setCouponError(err.message);
      } finally {
        setCouponChecking(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [couponCode, basePrice]);

  const payable = couponPreview?.finalPrice ?? basePrice;

  async function submit(e) {
    e.preventDefault();
    if (!selected || !selectedTheme) return;
    setLoading(true);
    try {
      const body = { userId: selected.id, themeId: selectedTheme.id };
      if (couponCode.trim()) body.couponCode = couponCode.trim();
      const res = await api.post('/support/users/theme', body);
      setToast({ msg: res.message ?? 'Theme purchased', ok: true });
      setSelectedTheme(null); setCouponCode(''); setCouponPreview(null);
    } catch (err) {
      setToast({ msg: err.message, ok: false });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{t('buyThemeTitle')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('buyThemeDesc')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        <UserPicker selected={selected} onSelect={setSelected} />
        <ThemePicker themes={themes} loading={themesLoading} selected={selectedTheme} onSelect={setSelectedTheme} />
      </div>

      <div className="max-w-4xl mt-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#6B21A8]/10 text-[#6B21A8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">{t('orderSummary')}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{t('orderSummaryDesc')}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            {selected && (
              <div className="flex-1 flex items-center gap-2 bg-[#6B21A8]/5 border border-[#6B21A8]/15 rounded-xl px-4 py-3">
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
            {selectedTheme && (
              <div className="flex-1 flex items-center gap-2 bg-[#6B21A8]/5 border border-[#6B21A8]/15 rounded-xl px-4 py-3">
                <div className="w-7 h-7 rounded-lg bg-[#6B21A8]/15 text-[#6B21A8] flex items-center justify-center text-xs font-semibold shrink-0">
                  {(selectedTheme.name_en || selectedTheme.name_ar)?.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{selectedTheme.name_en || selectedTheme.name_ar}</p>
                  <p className="text-xs text-gray-400 truncate">{basePrice > 0 ? `${basePrice.toLocaleString()} DZD` : t('notPriced')}</p>
                </div>
                <button type="button" onClick={() => setSelectedTheme(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            )}
          </div>

          <form onSubmit={submit} className="space-y-4">
            {selectedTheme && basePrice > 0 && (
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

            {selectedTheme && (
              <div className="bg-gray-50 rounded-xl px-4 py-3 space-y-1.5">
                {couponPreview && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-600">{t('discount')}</span>
                    <span className="text-xs font-medium text-emerald-600">−{couponPreview.discountAmount.toLocaleString()} DZD</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{t('costFromWallet')}</span>
                  <span className="text-sm font-bold text-[#6B21A8]">{basePrice > 0 ? `${payable.toLocaleString()} DZD` : t('notPriced')}</span>
                </div>
              </div>
            )}

            {(!selected || !selectedTheme) && (
              <p className="text-xs text-gray-400 italic">{t('selectUserAndThemeToContinue')}</p>
            )}

            <button
              type="submit"
              disabled={!selected || !selectedTheme || loading}
              className="w-full py-2.5 rounded-xl bg-[#6B21A8] hover:bg-[#581c87] text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? t('processing') : t('buyThemeBtn')}
            </button>
          </form>
        </div>
      </div>

      {toast && <Toast msg={toast.msg} ok={toast.ok} onClose={() => setToast(null)} />}
    </div>
  );
}
