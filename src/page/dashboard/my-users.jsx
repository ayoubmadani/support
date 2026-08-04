import { useEffect, useState, useCallback } from 'react';
import { api } from '../../lib/api';
import { useLang } from '../../i18n/LangContext';
import { getUserId } from '../../lib/auth';

function Avatar({ name }) {
  const initials = name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  return (
    <div className="w-9 h-9 rounded-full bg-[#6B21A8]/10 text-[#6B21A8] flex items-center justify-center text-xs font-semibold shrink-0">
      {initials}
    </div>
  );
}

function Toast({ msg, ok, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className={`fixed bottom-6 inset-e-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${ok ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
      {ok
        ? <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
        : <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>}
      {msg}
    </div>
  );
}

export default function MyUsers() {
  const { t } = useLang();
  const [users, setUsers]     = useState([]);
  const [loading, setLoad]    = useState(true);
  const [toast, setToast]     = useState(null);

  const [q, setQ]             = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearch]= useState(false);
  const [adding, setAdding]   = useState(null);
  const [open, setOpen]       = useState(false);

  const loadMyUsers = useCallback(async () => {
    setLoad(true);
    try {
      const data = await api.get('/support/users/my');
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      setUsers([]);
    } finally {
      setLoad(false);
    }
  }, []);

  useEffect(() => { loadMyUsers(); }, [loadMyUsers]);

  const searchUsers = useCallback(async (val) => {
    if (!val.trim()) { setResults([]); setOpen(false); return; }
    setSearch(true);
    try {
      const data = await api.get(`/admin/users/search?q=${encodeURIComponent(val)}&limit=8`);
      const list = data.data ?? data.users ?? data ?? [];
      const myId = getUserId();
      setResults(list.filter(u => u.id !== myId));
      setOpen(true);
    } catch {
      setResults([]);
    } finally {
      setSearch(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => searchUsers(q), 300);
    return () => clearTimeout(timer);
  }, [q, searchUsers]);

  async function addUser(u) {
    setAdding(u.id);
    try {
      const res = await api.post('/support/users/add', { userId: u.id });
      setToast({ msg: res.message ?? 'User added', ok: true });
      setQ(''); setResults([]); setOpen(false);
      loadMyUsers();
    } catch (err) {
      setToast({ msg: err.message, ok: false });
    } finally {
      setAdding(null);
    }
  }

  const count = users.length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{t('myUsersTitle')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('myUsersDesc')}</p>
      </div>

      {/* Add user search */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">{t('addUser')}</h2>
        <div className="relative">
          <svg className="absolute inset-s-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            placeholder={t('searchPlaceholder')}
            value={q}
            onChange={e => setQ(e.target.value)}
            className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors"
          />
          {searching && (
            <svg className="absolute inset-e-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          )}

          {open && results.length > 0 && (
            <div className="absolute z-10 mt-1 w-full bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden">
              {results.map(u => (
                <div key={u.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0">
                  <Avatar name={u.username} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{u.username}</p>
                    <p className="text-xs text-gray-400 truncate">{u.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addUser(u)}
                    disabled={adding === u.id}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-[#6B21A8]/10 text-[#6B21A8] text-xs font-semibold hover:bg-[#6B21A8]/20 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {adding === u.id ? '…' : t('add')}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Users list */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">{t('usersList')}</h2>
          <span className="text-xs text-gray-400">{count} {count !== 1 ? t('userPlural') : t('userSingular')}</span>
        </div>

        {loading ? (
          <div className="divide-y divide-gray-50">
            {[1, 2, 4].map(i => (
              <div key={i} className="flex items-center gap-3 px-4 sm:px-5 py-4">
                <div className="w-9 h-9 rounded-full bg-gray-100 animate-pulse shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 bg-gray-100 rounded animate-pulse w-32" />
                  <div className="h-3 bg-gray-100 rounded animate-pulse w-48" />
                </div>
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <p className="text-sm text-gray-400 italic text-center py-12">{t('noUsersYet')}</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {users.map(entry => {
              const u = entry.user ?? entry;
              return (
                <div key={entry.id ?? u.id} className="flex items-center gap-3 px-4 sm:px-5 py-4">
                  <Avatar name={u.username} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{u.username}</p>
                    <p className="text-xs text-gray-400 truncate">{u.email}</p>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0">
                    {new Date(entry.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {toast && <Toast msg={toast.msg} ok={toast.ok} onClose={() => setToast(null)} />}
    </div>
  );
}
