// Names, colours and texts that do not change.
import { t } from './i18n.js';

export const DISTRICTS = ['Alatau', 'Almaly', 'Auezov', 'Bostandyk', 'Medeu', 'Nauryzbay', 'Turksib', 'Zhetysu'];
export const districtName = (district) => t(`${district} district`); // 'Medeu' -> 'Medeu district'

export const MOODS = [
  { value: 'calm', label: 'Calm', emoji: '😌' },
  { value: 'good', label: 'Good', emoji: '🙂' },
  { value: 'tired', label: 'Tired', emoji: '😮‍💨' },
  { value: 'anxious', label: 'Anxious', emoji: '😟' },
  { value: 'drained', label: 'Drained', emoji: '🌧️' },
];
export const moodOf = (value) => MOODS.find((mood) => mood.value === value);

// Typical ranges for adults. Laboratories use slightly different ones.
export const MARKERS = [
  { value: 'ferritin', label: 'Ferritin', unit: 'ng/mL', min: 30, max: 100, about: 'Ferritin shows how much iron your body keeps in store.' },
  { value: 'vitamin_d', label: 'Vitamin D', unit: 'ng/mL', min: 30, max: 60, about: 'Vitamin D helps bones and immunity. In winter there is less sun, so it often goes down.' },
  { value: 'hemoglobin', label: 'Hemoglobin', unit: 'g/L', min: 120, max: 150, about: 'Hemoglobin is a protein in the blood that carries oxygen.' },
  { value: 'tsh', label: 'TSH (thyroid)', unit: 'mIU/L', min: 0.4, max: 4, about: 'TSH shows how the thyroid gland is regulated.' },
  { value: 'glucose', label: 'Fasting glucose', unit: 'mmol/L', min: 3.9, max: 5.5, about: 'Glucose is the sugar in your blood, measured in the morning before food.' },
];
export const markerOf = (value) => MARKERS.find((marker) => marker.value === value);

export function rangeStatus(marker, value) {
  if (value < marker.min) return { key: 'low', label: 'Below range' };
  if (value > marker.max) return { key: 'high', label: 'Above range' };
  return { key: 'ok', label: 'In range' };
}

// US AQI levels
const AIR_LEVELS = [
  { max: 50, key: 'good', label: 'Good', advice: 'The air is clean. A great time to open the windows and go for a walk.' },
  { max: 100, key: 'moderate', label: 'Moderate', advice: 'The air is acceptable. Very sensitive people should watch how they feel.' },
  { max: 150, key: 'sensitive', label: 'Unhealthy for sensitive groups', advice: 'Children, older people and people with asthma should spend less time outside. Move your run indoors.' },
  { max: 200, key: 'unhealthy', label: 'Unhealthy', advice: 'Keep the windows closed, avoid sport outside and wear an N95 mask if you go out.' },
  { max: Infinity, key: 'very', label: 'Very unhealthy', advice: 'Stay inside if you can. Keep the windows closed and use an air purifier.' },
];
// Family: who should be more careful when the air is bad.
export const AGE_GROUPS = [
  { value: 'child', label: 'Child' },
  { value: 'adult', label: 'Adult' },
  { value: 'senior', label: 'Older person' },
];

export function familyAdvice(person, aqi) {
  const isCareful = person.is_sensitive || person.age_group !== 'adult';
  if (aqi <= 50) return { key: 'ok', label: 'Can go out', text: 'The air is clean. A walk is a good idea.' };
  if (aqi <= 100) {
    return isCareful
      ? { key: 'watch', label: 'Watch', text: 'A short walk is fine. Go home if there is a cough or tiredness.' }
      : { key: 'ok', label: 'Can go out', text: 'The air is acceptable for a walk.' };
  }
  if (aqi <= 150) {
    return isCareful
      ? { key: 'stop', label: 'Better at home', text: 'Stay inside, close the windows and move sport indoors.' }
      : { key: 'watch', label: 'Watch', text: 'Less sport outside today. A short walk is fine.' };
  }
  return { key: 'stop', label: 'Better at home', text: 'Stay inside, keep the windows closed and wear an N95 mask outside.' };
}

// Day index: the average of mood, habits and air, each from 0 to 100.
const MOOD_SCORES = { calm: 100, good: 90, tired: 55, anxious: 45, drained: 30 };

export function dayIndex({ mood, done, all, aqi }) {
  const parts = [
    { label: 'Mood', score: mood ? MOOD_SCORES[mood] : null },
    { label: 'Habits', score: all > 0 ? Math.round((done / all) * 100) : null },
    { label: 'Air', score: Math.max(0, Math.round(100 - aqi / 2)) },
  ];
  const known = parts.filter((part) => part.score !== null);
  const total = Math.round(known.reduce((sum, part) => sum + part.score, 0) / known.length);
  return { total, parts };
}

export const airLevel = (aqi) => AIR_LEVELS.find((level) => aqi <= level.max);
