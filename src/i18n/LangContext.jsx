import { createContext, useContext, useEffect, useState } from 'react';
import translations from './translations';

const LangContext = createContext(null);
const RTL_LANGS = ['ar'];

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en');

  useEffect(() => {
    const dir = RTL_LANGS.includes(lang) ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    localStorage.setItem('lang', lang);
  }, [lang]);

  function t(key) {
    return translations[lang]?.[key] ?? translations.en[key] ?? key;
  }

  const isRTL = RTL_LANGS.includes(lang);

  return (
    <LangContext.Provider value={{ lang, setLang, t, isRTL }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}

export function LangSwitcher({ className = '' }) {
  const { lang, setLang } = useLang();
  const langs = [
    { code: 'en', label: 'EN' },
    { code: 'ar', label: 'ع' },
    { code: 'fr', label: 'FR' },
  ];
  return (
    <div className={`flex items-center bg-gray-100 rounded-lg p-0.5 gap-0.5 ${className}`}>
      {langs.map(l => (
        <button
          key={l.code}
          type="button"
          onClick={() => setLang(l.code)}
          className={`px-2 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
            lang === l.code
              ? 'bg-white shadow-sm text-[#6B21A8]'
              : 'text-gray-400 hover:text-gray-700'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
