import { useState, useEffect } from 'react';
import { translations } from '@/lib/translations';

export type Language = 'en' | 'hi' | 'mr';

export function useTranslation() {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const saved = localStorage.getItem('krisak-language') as Language;
    if (saved && ['en', 'hi', 'mr'].includes(saved)) {
      setLanguage(saved);
    }
  }, []);

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('krisak-language', lang);
  };

  const t = (key: string): string => {
    return translations[language]?.[key] || translations.en[key] || key;
  };

  return {
    language,
    changeLanguage,
    t
  };
}
