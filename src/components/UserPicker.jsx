import { useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api';
import { useLang } from '../i18n/LangContext';

function Avatar({ name }) {
  const initials = name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  return (
    <div className="w-9 h-9 rounded-full bg-[#6B21A8]/10 text-[#6B21A8] flex items-center justify-center text-xs font-semibold shrink-0">
      {initials}
    </div>
  );
}

export default function UserPicker({ selected, onSelect }) {
  const { t } = useLang();
  const [users, setUsers]  = useState([]);
  const [loading, setLoad] = useState(true);
  const [q, setQ]          = useState('');

  const load = useCallback(async () => {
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

  useEffect(() => { load(); }, [load]);

  const filtered = q.trim()
    ? users.filter(e => {
        const u = e.user ?? e;
        return u.username?.toLowerCase().includes(q.toLowerCase()) ||
               u.email?.toLowerCase().includes(q.toLowerCase());
      })
    : users;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5">
      <h2 className="text-sm font-semibold text-gray-900 mb-4">{t('selectUserTitle')}</h2>

      <div className="relative mb-3">
        <svg className="absolute inset-s-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="search"
          placeholder={t('filterUsers')}
          value={q}
          onChange={e => setQ(e.target.value)}
          className="w-full ps-9 pe-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors"
        />
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-3 p-2">
              <div className="w-9 h-9 rounded-full bg-gray-100 animate-pulse shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 bg-gray-100 rounded animate-pulse w-28" />
                <div className="h-3 bg-gray-100 rounded animate-pulse w-40" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-gray-400 italic text-center py-6">
          {users.length === 0 ? t('noUsersInList') : t('noMatch')}
        </p>
      ) : (
        <div className="space-y-0.5 max-h-72 overflow-y-auto">
          {filtered.map(entry => {
            const u = entry.user ?? entry;
            const isSelected = selected?.id === u.id;
            return (
              <button
                key={entry.id ?? u.id}
                type="button"
                onClick={() => onSelect(isSelected ? null : u)}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-start transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#6B21A8]/10 border border-[#6B21A8]/20'
                    : 'hover:bg-gray-50 border border-transparent'
                }`}
              >
                <Avatar name={u.username} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{u.username}</p>
                  <p className="text-xs text-gray-400 truncate">{u.email}</p>
                </div>
                {isSelected && (
                  <svg className="w-4 h-4 text-[#6B21A8] shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
