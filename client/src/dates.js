// Dates are kept as text: '2026-12-26'. This avoids time zone mistakes.
import { locale } from './i18n.js';

const pad = (number) => String(number).padStart(2, '0');
export const toText = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export function toDate(text) {
  const [year, month, day = 1] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export const today = () => toText(new Date());

export function addDays(text, days) {
  const date = toDate(text);
  date.setDate(date.getDate() + days);
  return toText(date);
}

export function addMonths(month, count) {
  const date = toDate(month);
  date.setMonth(date.getMonth() + count);
  return toText(date).slice(0, 7);
}

export const formatDay = (text) => toDate(text).toLocaleDateString(locale, { day: 'numeric', month: 'long' });
export const formatShort = (text) => toDate(text).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: '2-digit' });
export const formatMonth = (text) => toDate(text).toLocaleDateString(locale, { month: 'long', year: 'numeric' });
export const weekday = (text) => toDate(text).toLocaleDateString(locale, { weekday: 'short' });

// '2026-12-26T22:00' and 3 -> '22:00–01:00'
export function formatWindow({ from, hours }) {
  const start = Number(from.slice(11, 13));
  return `${pad(start)}:00–${pad((start + hours) % 24)}:00`;
}
