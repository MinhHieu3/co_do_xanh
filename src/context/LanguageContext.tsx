import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ENGLISH_HOME, publicPath } from '../seo/publicPath';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
const languageListeners = new Set<() => void>();

function subscribeLanguage(listener: () => void) {
  languageListeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    languageListeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function getBrowserLanguage() {
  const saved = localStorage.getItem('language');
  if (saved === 'VI' || saved === 'EN') return saved;
  return (navigator.language || '').toLowerCase().startsWith('vi') ? 'VI' : 'EN';
}

export const LanguageProvider = ({ children, initialLanguage }: { children: ReactNode; initialLanguage?: "VI" | "EN" }) => {
  const { pathname } = useLocation();
  const path = publicPath(pathname);
  const preferredLanguage = useSyncExternalStore(
    subscribeLanguage,
    getBrowserLanguage,
    () => initialLanguage ?? 'VI',
  );

  const pageLanguage = path === '/' ? 'VI' : path === ENGLISH_HOME ? 'EN' : undefined;
  const language = pageLanguage ?? preferredLanguage;
  useEffect(() => {
    if (pageLanguage && localStorage.getItem('language') !== pageLanguage) {
      localStorage.setItem('language', pageLanguage);
    }
  }, [pageLanguage]);

  const setLanguage = (lang: string) => {
    localStorage.setItem('language', lang);
    languageListeners.forEach((listener) => listener());
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
