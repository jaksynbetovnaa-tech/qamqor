// Air quality in Almaty: live data from Open-Meteo, or sample data if it is not available.
import { config } from '../config.js';

const MINUTE = 60 * 1000;
const LIVE_TIME = 30 * MINUTE; // ask the outside API at most once in 30 minutes
const RETRY_TIME = MINUTE; // after an error try again in a minute
const WINDOW_HOURS = 3;

let cache = null; // { air, validUntil }

// The cleanest 3 hours in a row during the next 24 hours.
export function findCleanWindow(hours) {
  const day = hours.slice(0, 24);
  let best = null;
  for (let start = 0; start + WINDOW_HOURS <= day.length; start++) {
    const part = day.slice(start, start + WINDOW_HOURS);
    const average = part.reduce((sum, hour) => sum + hour.aqi, 0) / WINDOW_HOURS;
    if (!best || average < best.average) {
      best = { from: part[0].time, hours: WINDOW_HOURS, average: Math.round(average) };
    }
  }
  return best;
}

async function loadLiveAir() {
  const query = new URLSearchParams({
    latitude: '43.25',
    longitude: '76.93',
    current: 'us_aqi,pm2_5',
    hourly: 'us_aqi',
    forecast_hours: '48',
    timezone: 'Asia/Almaty',
  });
  const response = await fetch(`${config.airApiUrl}?${query}`, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`Air API answered ${response.status}`);
  const data = await response.json();

  const hours = data.hourly.time
    .map((time, index) => ({ time, aqi: data.hourly.us_aqi[index] }))
    .filter((hour) => hour.aqi !== null);
  if (hours.length === 0 || data.current.us_aqi === null) throw new Error('Air API sent no values');

  return {
    source: 'live',
    updated_at: data.current.time,
    aqi: Math.round(data.current.us_aqi),
    pm25: data.current.pm2_5,
    hours,
    clean_window: findCleanWindow(hours),
  };
}

// A typical winter day, so the app also works without internet.
const SAMPLE_DAY = [148, 140, 132, 120, 109, 99, 90, 79, 69, 62, 56, 46, 37, 39, 41, 39, 37, 37, 35, 35, 35, 53, 74, 110];

export function sampleAir() {
  const hours = Array.from({ length: 48 }, (_, index) => {
    const date = new Date(Date.now() + index * 60 * 60 * 1000);
    // The 'sv-SE' format is 2026-12-26 16:24:00
    const local = date.toLocaleString('sv-SE', { timeZone: 'Asia/Almaty' });
    return { time: `${local.slice(0, 10)}T${local.slice(11, 13)}:00`, aqi: SAMPLE_DAY[index % 24] };
  });
  return {
    source: 'sample',
    updated_at: null,
    aqi: SAMPLE_DAY[0],
    pm25: 54.6,
    hours,
    clean_window: findCleanWindow(hours),
  };
}

export async function getAir() {
  if (cache && Date.now() < cache.validUntil) return cache.air;
  try {
    cache = { air: await loadLiveAir(), validUntil: Date.now() + LIVE_TIME };
  } catch (error) {
    console.warn('Live air data is not available, using sample data:', error.message);
    cache = { air: sampleAir(), validUntil: Date.now() + RETRY_TIME };
  }
  return cache.air;
}
