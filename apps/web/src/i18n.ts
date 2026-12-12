import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import dayjs from 'dayjs';

import 'dayjs/locale/en';
import 'dayjs/locale/az';

import { az } from './locales/az';
import { en } from './locales/en';

// Dates and the page itself (screen readers, hyphenation, browser
// translation) follow the chosen language.
const applyLanguage = () => {
  const language = i18n.resolvedLanguage ?? 'az';
  dayjs.locale(language);
  document.documentElement.lang = language;
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init(
    {
      resources: {
        en: { translation: en },
        az: { translation: az },
      },
      supportedLngs: ['az', 'en'],
      load: 'languageOnly',
      fallbackLng: 'az',
      interpolation: {
        escapeValue: false,
      },
    },
    applyLanguage
  );

i18n.on('languageChanged', applyLanguage);

export default i18n;
