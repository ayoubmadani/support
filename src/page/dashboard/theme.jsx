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

export default function BuyTheme() {
  const { t } = useLang();
  const [selected, setSelected] = useState(null);
  const [themes, setThemes]     = useState([]);
  const [themeId, setThemeId]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [toast, setToast]       = useState(null);

  useEffect(() => {
    api.get('/admin/themes?limit=100')
      .then(d => setThemes(d.data ?? d.themes ?? d ?? []))
      .catch(() => {});
  }, []);

  const selectedTheme = themes.find(th => th.id === themeId);

  async function submit(e) {
    e.preventDefault();
    if (!selected || !themeId) return;
    setLoading(true);
    try {
      const res = await api.post('/support/users/theme', { userId: selected.id, themeId });
      setToast({ msg: res.message ?? 'Theme purchased', ok: true });
      setThemeId('');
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-3xl">
        <UserPicker selected={selected} onSelect={setSelected} />

        <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#6B21A8]/10 text-[#6B21A8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">{t('selectTheme')}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{t('selectThemeDesc')}</p>
            </div>
          </div>

          {selected && (
            <div className="flex items-center gap-2 bg-[#6B21A8]/5 border border-[#6B21A8]/15 rounded-xl px-4 py-3 mb-5">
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

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">{t('themeLabel')}</label>
              <select
                value={themeId}
                onChange={e => setThemeId(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors bg-white"
              >
                <option value="">{t('chooseTheme')}</option>
                {themes.map(th => (
                  <option key={th.id} value={th.id}>
                    {th.name_en || th.name_ar} — {Number(th.price).toLocaleString()} DZD
                  </option>
                ))}
              </select>
            </div>

            {selectedTheme && (
              <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                <span className="text-xs text-gray-500">{t('costFromWallet')}</span>
                <span className="text-sm font-bold text-[#6B21A8]">{Number(selectedTheme.price).toLocaleString()} DZD</span>
              </div>
            )}

            {!selected && (
              <p className="text-xs text-gray-400 italic">{t('selectUserToContinue')}</p>
            )}

            <button
              type="submit"
              disabled={!selected || !themeId || loading}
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
