import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import es from './locales/es.json';

const STORAGE_KEY = 'theremin:lang';

const stored = (() => {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
})();

const browserLang = (() => {
  if (typeof navigator === 'undefined') return 'en';
  return (navigator.language || navigator.userLanguage || 'en').split('-')[0];
})();

const initial = stored || (['en', 'es'].includes(browserLang) ? browserLang : 'en');

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      es: { translation: es },
    },
    lng: initial,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    returnNull: false,
  });

i18n.on('languageChanged', (lng) => {
  try { localStorage.setItem(STORAGE_KEY, lng); } catch { /* storage disabled */ }
  if (typeof document !== 'undefined') document.documentElement.lang = lng;
});

if (typeof document !== 'undefined') document.documentElement.lang = initial;

export default i18n;
