import { useEffect, useState, useCallback } from 'react';
import { api } from '../../lib/api';
import UserPicker from '../../components/UserPicker';
import { useLang } from '../../i18n/LangContext';

function Toast({ msg, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: 'bg-emerald-600 text-white',
    warn:    'bg-amber-500 text-white',
    error:   'bg-red-600 text-white',
  };
  const icons = {
    success: <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />,
    warn:    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />,
    error:   <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />,
  };

  return (
    <div className={`fixed bottom-6 inset-e-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium max-w-sm ${styles[type]}`}>
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
        {icons[type]}
      </svg>
      <span className="flex-1">{msg}</span>
      <button type="button" onClick={onClose} className="ms-1 opacity-70 hover:opacity-100">✕</button>
    </div>
  );
}

export default function Stores() {
  const { t } = useLang();
  const [stores, setStores]               = useState([]);
  const [loading, setLoading]             = useState(true);
  const [selectedStore, setSelectedStore] = useState(null);
  const [targetUser, setTargetUser]       = useState(null);
  const [transferring, setTransferring]   = useState(false);
  const [toast, setToast]                 = useState(null);

  const loadStores = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get('/support/stores');
      setStores(Array.isArray(data) ? data : []);
    } catch {
      setStores([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStores(); }, [loadStores]);

  async function transfer() {
    if (!selectedStore || !targetUser) return;
    setTransferring(true);
    try {
      const res = await api.post('/support/stores/transfer', {
        storeId: selectedStore.id,
        targetUserId: targetUser.id,
      });
      setToast({ msg: res.message ?? 'Store transferred', type: res.themeUnlinked ? 'warn' : 'success' });
      setSelectedStore(null);
      setTargetUser(null);
      loadStores();
    } catch (err) {
      setToast({ msg: err.message, type: 'error' });
    } finally {
      setTransferring(false);
    }
  }

  const count = stores.length;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{t('myStoresTitle')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('myStoresDesc')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Stores list */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">{t('storesHeading')}</h2>
              <span className="text-xs text-gray-400">{count} {count !== 1 ? t('storePlural') : t('storeSingular')}</span>
            </div>

            {loading ? (
              <div className="divide-y divide-gray-50">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center gap-4 px-4 sm:px-5 py-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 animate-pulse shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-100 rounded animate-pulse w-36" />
                      <div className="h-3 bg-gray-100 rounded animate-pulse w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : stores.length === 0 ? (
              <p className="text-sm text-gray-400 italic text-center py-12">{t('noStores')}</p>
            ) : (
              <div className="divide-y divide-gray-50">
                {stores.map(store => {
                  const isSelected = selectedStore?.id === store.id;
                  return (
                    <button
                      key={store.id}
                      type="button"
                      onClick={() => setSelectedStore(isSelected ? null : store)}
                      className={`flex items-center gap-4 w-full px-4 sm:px-5 py-4 text-start transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#6B21A8]/5 border-s-2 border-[#6B21A8]'
                          : 'hover:bg-gray-50 border-s-2 border-transparent'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#6B21A8]/10 text-[#6B21A8] flex items-center justify-center shrink-0 font-bold text-sm">
                        {store.name?.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{store.name}</p>
                        <p className="text-xs text-gray-400 truncate">{store.subdomain}</p>
                        {store.theme && (
                          <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-violet-50 text-violet-600 text-xs font-medium">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                            </svg>
                            {store.theme.name_en || store.theme.name_ar}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`inline-flex items-center gap-1 text-xs font-medium ${store.isActive ? 'text-emerald-600' : 'text-gray-400'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${store.isActive ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                          {store.isActive ? t('active') : t('inactive')}
                        </span>
                        {isSelected && (
                          <svg className="w-4 h-4 text-[#6B21A8]" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Transfer panel */}
        <div className="space-y-4">
          <UserPicker selected={targetUser} onSelect={setTargetUser} />

          <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">{t('transferOwnership')}</h2>

            <div className="mb-3">
              <p className="text-xs font-medium text-gray-400 mb-2">{t('storeLabel')}</p>
              {selectedStore ? (
                <div className="flex items-center gap-3 bg-[#6B21A8]/5 border border-[#6B21A8]/15 rounded-xl px-3 py-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#6B21A8]/10 text-[#6B21A8] flex items-center justify-center text-xs font-bold shrink-0">
                    {selectedStore.name?.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{selectedStore.name}</p>
                    <p className="text-xs text-gray-400">{selectedStore.subdomain}</p>
                  </div>
                  <button type="button" onClick={() => setSelectedStore(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">{t('selectStoreHint')}</p>
              )}
            </div>

            {selectedStore?.themeId && (
              <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 mb-3">
                <svg className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
                <p className="text-xs text-amber-700">
                  {t('themeWarning') || 'This store has an active theme. If the new user does not own it, the theme will be unlinked.'}
                </p>
              </div>
            )}

            {selectedStore && targetUser && (
              <div className="flex justify-center my-3">
                <svg className="w-5 h-5 text-[#6B21A8]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </div>
            )}

            <div className="mb-5">
              <p className="text-xs font-medium text-gray-400 mb-2">{t('transferTo')}</p>
              {targetUser ? (
                <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2.5">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-semibold shrink-0">
                    {targetUser.username?.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{targetUser.username}</p>
                    <p className="text-xs text-gray-400 truncate">{targetUser.email}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">{t('selectUserHint')}</p>
              )}
            </div>

            <button
              type="button"
              onClick={transfer}
              disabled={!selectedStore || !targetUser || transferring}
              className="w-full py-2.5 rounded-xl bg-[#6B21A8] hover:bg-[#581c87] text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {transferring ? t('transferring') : t('transferStore')}
            </button>
          </div>
        </div>
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
