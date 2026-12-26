import { language, switchLanguage } from '../i18n.js';

export default function LanguageButton() {
  return (
    <button type="button" className="button small language" onClick={switchLanguage} lang={language === 'ru' ? 'en' : 'ru'}>
      {language === 'ru' ? 'English' : 'Русский'}
    </button>
  );
}
