// API tests: real HTTP requests to the app with a separate test database.
// Run: npm test
import 'dotenv/config';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';

// Switch to "<database>_test" BEFORE the app is loaded, so real data is safe.
const url = new URL(process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL);
if (!process.env.TEST_DATABASE_URL) url.pathname += '_test';
process.env.DATABASE_URL = url.toString();

// A fake air quality API: the tests must work without internet.
const fakeAir = createServer((req, res) => {
  const time = Array.from({ length: 48 }, (_, i) => `2026-12-${26 + Math.floor(i / 24)}T${String(i % 24).padStart(2, '0')}:00`);
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    current: { time: '2026-12-26T00:15', us_aqi: 120.4, pm2_5: 43.1 },
    hourly: { time, us_aqi: time.map((_, i) => (i >= 5 && i <= 7 ? 30 : 100)) },
  }));
});
await new Promise((resolve) => { fakeAir.listen(0, resolve); });
process.env.AIR_API_URL = `http://localhost:${fakeAir.address().port}`;

const { setupDatabase } = await import('../src/db/setup.js');
const { app } = await import('../src/app.js');
const { pool } = await import('../src/db/pool.js');
const { sampleAir } = await import('../src/services/air.js');
const { findTopic } = await import('../src/services/chatTopic.js');

let server;
let base;
let ayana; // tokens
let dana;

async function api(method, path, { as, body, raw } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(as && { Authorization: `Bearer ${as}` }) },
    body: raw ?? (body && JSON.stringify(body)),
  });
  const text = await response.text();
  return { status: response.status, data: text ? JSON.parse(text) : null };
}

const register = (name) =>
  api('POST', '/auth/register', { body: { name, email: `${name}@Test.com`, password: 'password123', district: 'Almaly' } });

before(async () => {
  await setupDatabase({ seed: false });
  await pool.query("INSERT INTO places (name, area) VALUES ('Medeu', 'Foothills')");
  await pool.query("INSERT INTO tours (title, day, start_time, price, spots) VALUES ('Medeu', CURRENT_DATE + 5, '09:00', 5000, 1)");
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://localhost:${server.address().port}/api`;
});

after(async () => {
  server.close();
  fakeAir.close();
  await pool.end();
});

test('health check reaches the database', async () => {
  assert.equal((await api('GET', '/health')).status, 200);
});

test('register: 201, and the password hash is never sent', async () => {
  const result = await register('ayana');
  assert.equal(result.status, 201);
  assert.ok(!JSON.stringify(result.data).includes('hash'));
  ayana = result.data.token;
  dana = (await register('dana')).data.token;
  const { rows } = await pool.query('SELECT password_hash FROM users LIMIT 1');
  assert.match(rows[0].password_hash, /^\$2b\$10\$/); // bcrypt
});

test('register: 409 for a used email, 400 for bad data', async () => {
  assert.equal((await register('ayana')).status, 409);
  const bad = await api('POST', '/auth/register', { body: { name: 'A', email: 'nope', password: '123' } });
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.data.fields), ['name', 'email', 'password', 'district']);
});

test('login: 200 with the right password, 401 with a wrong one', async () => {
  const login = (password) => api('POST', '/auth/login', { body: { email: 'ayana@test.com', password } });
  assert.equal((await login('password123')).status, 200);
  assert.equal((await login('wrong')).status, 401);
});

test('personal data needs a login: 401', async () => {
  for (const path of ['/moods?month=2026-01', '/labs', '/habits?day=2026-01-01', '/places', '/family', '/plans', '/tours', '/chat', '/auth/me']) {
    assert.equal((await api('GET', path)).status, 401, path);
  }
  assert.equal((await api('GET', '/labs', { as: 'fake.token.here' })).status, 401);
});

test('mood: save, replace on the same day, read, delete', async () => {
  const put = (body) => api('PUT', '/moods/2026-01-10', { as: ayana, body });
  assert.equal((await put({ mood: 'tired', note: 'Smog' })).status, 200);
  assert.equal((await put({ mood: 'calm' })).data.mood, 'calm');
  const list = await api('GET', '/moods?month=2026-01', { as: ayana });
  assert.deepEqual(list.data, [{ day: '2026-01-10', mood: 'calm', note: '' }]);
  assert.equal((await api('DELETE', '/moods/2026-01-10', { as: ayana })).status, 204);
  assert.equal((await api('DELETE', '/moods/2026-01-10', { as: ayana })).status, 404);
});

test('mood: bad data gives 400', async () => {
  const put = (day, body) => api('PUT', `/moods/${day}`, { as: ayana, body });
  assert.equal((await put('2026-01-10', { mood: 'angry' })).status, 400);
  assert.equal((await put('2026-02-31', { mood: 'calm' })).status, 400);
  assert.equal((await put('2099-01-01', { mood: 'calm' })).status, 400);
  assert.equal((await api('GET', '/moods?month=13', { as: ayana })).status, 400);
});

test('lab results: create, read, update, delete', async () => {
  const body = { marker: 'ferritin', value: 14.5, measured_on: '2026-01-10' };
  const created = await api('POST', '/labs', { as: ayana, body });
  assert.equal(created.status, 201);
  assert.equal(created.data.value, 14.5);
  assert.equal((await api('POST', '/labs', { as: ayana, body })).status, 409); // the same test and day
  assert.equal((await api('POST', '/labs', { as: ayana, body: { ...body, value: 'much' } })).status, 400);

  const path = `/labs/${created.data.id}`;
  assert.equal((await api('PUT', path, { as: ayana, body: { ...body, value: 20 } })).data.value, 20);
  assert.equal((await api('PUT', path, { as: dana, body })).status, 403); // not her record
  assert.equal((await api('DELETE', path, { as: dana })).status, 403);
  assert.equal((await api('GET', '/labs', { as: dana })).data.length, 0);
  assert.equal((await api('DELETE', path, { as: ayana })).status, 204);
  assert.equal((await api('DELETE', path, { as: ayana })).status, 404);
  assert.equal((await api('DELETE', '/labs/abc', { as: ayana })).status, 400);
});

test('habits: create, rename, check a day, uncheck, delete', async () => {
  const text = "'); DROP TABLE habits; --"; // SQL injection is saved as ordinary text
  const created = await api('POST', '/habits', { as: ayana, body: { title: text } });
  assert.equal(created.status, 201);
  assert.equal(created.data.title, text);
  const path = `/habits/${created.data.id}`;

  assert.equal((await api('PATCH', path, { as: ayana, body: { title: 'Water' } })).data.title, 'Water');
  assert.equal((await api('PATCH', path, { as: ayana, body: { title: ' ' } })).status, 400);
  assert.equal((await api('PATCH', path, { as: dana, body: { title: 'x' } })).status, 403);

  const checks = async () => (await api('GET', '/habits?day=2026-01-10', { as: ayana })).data[0].checks;
  await api('PUT', `${path}/checks/2026-01-10`, { as: ayana });
  assert.equal((await api('PUT', `${path}/checks/2026-01-10`, { as: ayana })).status, 204); // twice is fine
  await api('PUT', `${path}/checks/2026-01-03`, { as: ayana }); // older than a week
  assert.deepEqual(await checks(), ['2026-01-10']);
  await api('DELETE', `${path}/checks/2026-01-10`, { as: ayana });
  assert.deepEqual(await checks(), []);

  assert.equal((await api('DELETE', path, { as: ayana })).status, 204);
  assert.equal((await api('DELETE', path, { as: ayana })).status, 404);
});

test('places: save, save twice (409), remove, missing place (404)', async () => {
  const [place] = (await api('GET', '/places', { as: ayana })).data;
  assert.equal(place.saved, false);
  const path = `/places/${place.id}/save`;
  assert.equal((await api('POST', path, { as: ayana })).status, 201);
  assert.equal((await api('POST', path, { as: ayana })).status, 409);
  assert.equal((await api('GET', '/places', { as: ayana })).data[0].saved, true);
  assert.equal((await api('GET', '/places', { as: dana })).data[0].saved, false);
  assert.equal((await api('DELETE', path, { as: ayana })).status, 204);
  assert.equal((await api('POST', '/places/999999/save', { as: ayana })).status, 404);
});

test('air: live data and the cleanest 3 hours', async () => {
  const { data } = await api('GET', '/air');
  assert.equal(data.source, 'live');
  assert.equal(data.aqi, 120);
  assert.equal(data.hours.length, 48);
  assert.deepEqual(data.clean_window, { from: '2026-12-26T05:00', hours: 3, average: 30 });
});

test('air: sample data has the same shape', () => {
  const air = sampleAir();
  assert.equal(air.source, 'sample');
  assert.equal(air.hours.length, 48);
  assert.match(air.hours[0].time, /^\d{4}-\d{2}-\d{2}T\d{2}:00$/);
  assert.equal(air.clean_window.average, 35);
});

test('family: create, update, delete, only your own', async () => {
  const body = { name: 'Alikhan', age_group: 'child', is_sensitive: true, district: 'Turksib' };
  const created = await api('POST', '/family', { as: ayana, body });
  assert.equal(created.status, 201);
  assert.equal((await api('POST', '/family', { as: ayana, body: { ...body, age_group: 'baby' } })).status, 400);
  const path = `/family/${created.data.id}`;
  assert.equal((await api('PUT', path, { as: dana, body })).status, 403);
  assert.equal((await api('PUT', path, { as: ayana, body: { ...body, is_sensitive: false } })).data.is_sensitive, false);
  assert.equal((await api('DELETE', path, { as: ayana })).status, 204);
});

test('plans: a visit with time, a check without time, done, delete', async () => {
  const visit = { kind: 'visit', title: 'Therapist', day: '2099-03-01', time: '09:30', place: 'Clinic' };
  const created = await api('POST', '/plans', { as: ayana, body: visit });
  assert.equal(created.data.time, '09:30');
  const check = await api('POST', '/plans', { as: ayana, body: { kind: 'check', title: 'Vitamin D', day: '2099-01-01' } });
  assert.equal(check.data.time, null);
  assert.equal((await api('GET', '/plans', { as: ayana })).data[0].title, 'Vitamin D'); // sorted by day
  assert.equal((await api('POST', '/plans', { as: ayana, body: { ...visit, time: '25:00' } })).status, 400);
  const path = `/plans/${created.data.id}`;
  assert.equal((await api('PUT', path, { as: ayana, body: { ...visit, is_done: true } })).data.is_done, true);
  assert.equal((await api('DELETE', path, { as: dana })).status, 403);
  assert.equal((await api('DELETE', path, { as: ayana })).status, 204);
});

test('tours: two people want the last place, only one gets it', async () => {
  const [tour] = (await api('GET', '/tours', { as: ayana })).data;
  const path = `/tours/${tour.id}/book`;
  const results = await Promise.all([ayana, dana].map((as) => api('POST', path, { as })));
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 409]);
  const winner = results[0].status === 201 ? ayana : dana;
  assert.equal((await api('POST', path, { as: winner })).status, 409); // twice
  assert.equal((await api('GET', '/tours', { as: winner })).data[0].joined, true);
  assert.equal((await api('DELETE', path, { as: winner })).status, 204);
  assert.equal((await api('DELETE', path, { as: winner })).status, 404);
  assert.equal((await api('POST', '/tours/999999/book', { as: ayana })).status, 404);
});

test('challenge: 10 points for a habit, 5 habits a day at most, only members are shown', async () => {
  for (let number = 1; number <= 6; number++) {
    const habit = await api('POST', '/habits', { as: ayana, body: { title: `Habit ${number}` } });
    await api('PUT', `/habits/${habit.data.id}/checks/2026-01-10`, { as: ayana });
  }
  const show = async (as) => (await api('GET', '/challenge?day=2026-01-10', { as })).data;
  assert.deepEqual(await show(ayana), { points: 50, joined: false, top: [] });
  await api('PUT', '/challenge/me', { as: ayana });
  assert.deepEqual((await show(dana)).top, [{ name: 'ayana', points: 50, is_me: false }]);
  await api('DELETE', '/challenge/me', { as: ayana });
  assert.equal((await show(ayana)).joined, false);
});

test('chat: finds the topic, keeps messages private, can be cleared', async () => {
  const sent = await api('POST', '/chat', { as: ayana, body: { text: 'Устала от учёбы' } });
  assert.equal(sent.status, 201);
  assert.equal(sent.data.topic, 'study');
  assert.equal((await api('POST', '/chat', { as: ayana, body: { text: ' ' } })).status, 400);
  assert.equal((await api('GET', '/chat', { as: ayana })).data.length, 1);
  assert.equal((await api('GET', '/chat', { as: dana })).data.length, 0);
  assert.equal((await api('DELETE', '/chat', { as: ayana })).status, 204);
  assert.equal((await api('GET', '/chat', { as: ayana })).data.length, 0);
});

test('chat: safety topics always win', () => {
  for (const text of ['I want to die because of exams', 'Не хочу жить', 'я хочу умереть', 'I don\u2019t want to live', 'думаю о самоубийстве']) {
    assert.equal(findTopic(text), 'danger', text);
  }
  assert.equal(findTopic('Меня бьёт отец'), 'violence');
  assert.equal(findTopic('Low ferritin scares me'), 'tests');
  assert.equal(findTopic('qwerty'), 'other');
});

test('broken JSON gives 400, an unknown address gives 404', async () => {
  assert.equal((await api('POST', '/auth/login', { raw: '{oops' })).status, 400);
  assert.equal((await api('GET', '/nothing')).status, 404);
});
