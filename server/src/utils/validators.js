// Checks request data. Each function returns clean values or throws a 400 error.
import { ApiError } from './ApiError.js';

export const DISTRICTS = ['Alatau', 'Almaly', 'Auezov', 'Bostandyk', 'Medeu', 'Nauryzbay', 'Turksib', 'Zhetysu'];
const MOODS = ['calm', 'good', 'tired', 'anxious', 'drained'];
const MARKERS = ['ferritin', 'vitamin_d', 'hemoglobin', 'tsh', 'glucose'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const MAX_ID = 2147483647; // the largest PostgreSQL INTEGER
const ONE_DAY = 24 * 60 * 60 * 1000;

function throwIfInvalid(fields) {
  if (Object.keys(fields).length > 0) {
    throw new ApiError(400, 'Please check the highlighted fields', fields);
  }
}

const text = (value) => (typeof value === 'string' ? value.trim() : '');

function isRealDate(value) {
  const date = new Date(`${value}T00:00:00Z`);
  // 2026-02-31 would silently become 2026-03-03, so compare it back.
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(date.getTime())
    && date.toISOString().startsWith(value);
}

// For days that already happened. Returns an explanation, or null if the day is fine.
function dayProblem(value) {
  if (!isRealDate(value)) return 'Use a real date: YYYY-MM-DD';
  // One extra day, because the user's time zone can be ahead of the server's.
  if (Date.parse(value) > Date.now() + ONE_DAY) return 'The date cannot be in the future';
  return null;
}

export function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > MAX_ID) {
    throw new ApiError(400, 'The id must be a positive whole number');
  }
  return id;
}

export function parseDay(value) {
  const problem = dayProblem(value);
  if (problem) throw new ApiError(400, problem);
  return value;
}

export function parseMonth(value) {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    throw new ApiError(400, 'Use a month: YYYY-MM');
  }
  return value;
}

export function validateRegister(body = {}) {
  const name = text(body.name);
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const fields = {};
  if (name.length < 2 || name.length > 80) fields.name = 'Name must be 2 to 80 characters';
  if (!EMAIL_PATTERN.test(email) || email.length > 255) fields.email = 'Enter a valid email';
  if (password.length < 8) fields.password = 'Password must be at least 8 characters';
  // bcrypt ignores everything after 72 bytes, so longer passwords are refused.
  else if (Buffer.byteLength(password) > 72) fields.password = 'Password is too long (72 bytes max)';
  if (!DISTRICTS.includes(body.district)) fields.district = 'Choose a district';
  throwIfInvalid(fields);
  return { name, email, password, district: body.district };
}

export function validateLogin(body = {}) {
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const fields = {};
  if (!email) fields.email = 'Enter your email';
  if (!password) fields.password = 'Enter your password';
  throwIfInvalid(fields);
  return { email, password };
}

export function validateMood(body = {}) {
  const note = text(body.note);
  const fields = {};
  if (!MOODS.includes(body.mood)) fields.mood = `Mood must be one of: ${MOODS.join(', ')}`;
  if (note.length > 500) fields.note = 'Note must be under 500 characters';
  throwIfInvalid(fields);
  return { mood: body.mood, note };
}

export function validateLab(body = {}) {
  const { marker, value } = body;
  const measured_on = text(body.measured_on);
  const fields = {};
  if (!MARKERS.includes(marker)) fields.marker = `Test must be one of: ${MARKERS.join(', ')}`;
  if (typeof value !== 'number' || !(value >= 0.01 && value < 10000)) fields.value = 'Enter a number from 0.01 to 9999';
  const problem = dayProblem(measured_on);
  if (problem) fields.measured_on = problem;
  throwIfInvalid(fields);
  return { marker, value, measured_on };
}

export function validateHabit(body = {}) {
  const title = text(body.title);
  throwIfInvalid(title && title.length <= 100 ? {} : { title: 'Habit must be 1 to 100 characters' });
  return title;
}

export function validateFamilyMember(body = {}) {
  const name = text(body.name);
  const fields = {};
  if (!name || name.length > 80) fields.name = 'Name must be 1 to 80 characters';
  if (!['child', 'adult', 'senior'].includes(body.age_group)) fields.age_group = 'Choose an age group';
  if (!DISTRICTS.includes(body.district)) fields.district = 'Choose a district';
  throwIfInvalid(fields);
  return { name, age_group: body.age_group, is_sensitive: body.is_sensitive === true, district: body.district };
}

export function validatePlan(body = {}) {
  const plan = {
    kind: body.kind,
    title: text(body.title),
    day: text(body.day),
    time: body.time || null,
    place: text(body.place),
    is_done: body.is_done === true,
  };
  const fields = {};
  if (!['visit', 'check'].includes(plan.kind)) fields.kind = 'Choose a visit or a health check';
  if (!plan.title || plan.title.length > 100) fields.title = 'Title must be 1 to 100 characters';
  if (!isRealDate(plan.day)) fields.day = 'Use a real date: YYYY-MM-DD';
  if (plan.time !== null && !TIME_PATTERN.test(plan.time)) fields.time = 'Use a real time: HH:MM';
  if (plan.place.length > 100) fields.place = 'Place must be under 100 characters';
  throwIfInvalid(fields);
  return plan;
}

export function validateMessage(body = {}) {
  const message = text(body.text);
  throwIfInvalid(message && message.length <= 1000 ? {} : { text: 'Message must be 1 to 1000 characters' });
  return message;
}
