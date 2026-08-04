import { useState } from 'react';
import { useLang } from '../i18n/LangContext';

function ThemeThumb({ name }) {
  const initials = name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  return (
    <div className="w-9 h-9 rounded-lg bg-[#6B21A8]/10 text-[#6B21A8] flex items-center justify-center text-xs font-semibold shrink-0">
      {initials}
    </div>
  );
}

export default function ThemePicker({ themes, loading, selected, onSelect }) {
  const { t } = useLang();
  const [q, setQ] = useState('');

  const query = q.trim().toLowerCase();
  const filtered = query
    ? themes.filter(th =>
        (th.name_en || '').toLowerCase().includes(query) ||
        (th.name_ar || '').toLowerCase().includes(query) ||
        (th.type?.name || '').toLowerCase().includes(query)
      )
    : themes;

  const groups = new Map();
  for (const th of filtered) {
    const key = th.type?.name || t('uncategorized');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(th);
  }
  const sortedGroups = [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  sortedGroups.forEach(([, list]) => list.sort((a, b) => {
    const aPriced = Number(a.price) > 0;
    const bPriced = Number(b.price) > 0;
    if (aPriced !== bPriced) return aPriced ? -1 : 1;
    return (a.name_en || '').localeCompare(b.name_en || '');
  }));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5">
      <h2 className="text-sm font-semibold text-gray-900 mb-4">{t('selectTheme')}</h2>

      <div className="relative mb-3">
        <svg className="absolute inset-s-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="search"
          placeholder={t('filterThemes')}
          value={q}
          onChange={e => setQ(e.target.value)}
          className="w-full ps-9 pe-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors"
        />
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-3 p-2">
              <div className="w-9 h-9 rounded-lg bg-gray-100 animate-pulse shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 bg-gray-100 rounded animate-pulse w-32" />
                <div className="h-3 bg-gray-100 rounded animate-pulse w-20" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-gray-400 italic text-center py-6">
          {themes.length === 0 ? t('noThemesFound') : t('noMatch')}
        </p>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto pe-1">
          {sortedGroups.map(([category, list]) => (
            <div key={category}>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-1 mb-1">{category}</p>
              <div className="space-y-0.5">
                {list.map(th => {
                  const isSelected = selected?.id === th.id;
                  const price = Number(th.price);
                  return (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => onSelect(isSelected ? null : th)}
                      className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-start transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#6B21A8]/10 border border-[#6B21A8]/20'
                          : 'hover:bg-gray-50 border border-transparent'
                      }`}
                    >
                      <ThemeThumb name={th.name_en || th.name_ar} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{th.name_en || th.name_ar}</p>
                        {price > 0 ? (
                          <p className="text-xs text-gray-400">{price.toLocaleString()} DZD</p>
                        ) : (
                          <p className="text-xs font-medium text-amber-600">{t('notPriced')}</p>
                        )}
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
