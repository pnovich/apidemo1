import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en/translation.json';
import uk from './locales/uk/translation.json';

const LANGUAGE_STORAGE_KEY = 'todo-demo-language';
const supportedLanguages = ['en', 'uk'];

function getInitialLanguage() {
  try {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (supportedLanguages.includes(savedLanguage)) return savedLanguage;
  } catch {
    // Continue with the browser language when local storage is unavailable.
  }

  return navigator.language?.toLowerCase().startsWith('uk') ? 'uk' : 'en';
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, uk: { translation: uk } },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (language) => {
  const normalizedLanguage = language.split('-')[0];
  document.documentElement.lang = normalizedLanguage;
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, normalizedLanguage);
  } catch {
    // The active language still works for this session.
  }
});

document.documentElement.lang = i18n.language.split('-')[0];

export default i18n;
