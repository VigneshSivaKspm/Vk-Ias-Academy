import React, { createContext, useContext, useEffect, useState } from 'react';
import { en, type TranslationKeys } from '@/i18n/en';
import { ta } from '@/i18n/ta';

export type LanguageCode = 'en' | 'ta';

interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  toggleLang: () => void;
  t: TranslationKeys;
  pick: (english: string, tamil?: string | null) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = window.localStorage.getItem('vk_ias_lang');
    return saved === 'ta' ? 'ta' : 'en';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage.setItem('vk_ias_lang', lang);
  }, [lang]);

  const setLang = (next: LanguageCode) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ta' : 'en'));
  const t = lang === 'ta' ? ta : en;

  const pick = (english: string, tamil?: string | null) => {
    if (lang === 'ta' && tamil && tamil.trim().length > 0) {
      return tamil;
    }
    return english;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
