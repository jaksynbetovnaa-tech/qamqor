// Two languages. English text is the key: t('Save') gives 'Сохранить' in Russian.
// If a translation is missing, the English text is shown.
import { ru } from './ru.js';

const LANGUAGE_KEY = 'qamqor_lang';
export const language = localStorage.getItem(LANGUAGE_KEY) === 'ru' ? 'ru' : 'en';
export const locale = language === 'ru' ? 'ru-RU' : 'en-GB';
document.documentElement.lang = language;

// t('{done} of {all} done', { done: 2, all: 4 }) -> '2 of 4 done'
export function t(text, values = {}) {
  let result = language === 'ru' ? ru[text] ?? text : text;
  for (const [name, value] of Object.entries(values)) result = result.replace(`{${name}}`, value);
  return result;
}

export function switchLanguage() {
  localStorage.setItem(LANGUAGE_KEY, language === 'ru' ? 'en' : 'ru');
  window.location.reload(); // the page opens again with the new language
}
