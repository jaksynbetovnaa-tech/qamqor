// Overview of the day: mind, body, air, habits and links to all pages.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLoad } from '../useLoad.js';
import { MARKERS, airLevel, moodOf, rangeStatus } from '../data.js';
import { formatDay, formatShort, formatWindow, today } from '../dates.js';
import { t } from '../i18n.js';
import DayIndex from '../components/DayIndex.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';
import MoodPicker from '../components/MoodPicker.jsx';
import { MENU } from '../components/Layout.jsx';

export default function HomePage() {
  const { user } = useAuth();
  const day = today();
  const moods = useLoad(`/moods?month=${day.slice(0, 7)}`);
  const habits = useLoad(`/habits?day=${day}`);
  const labs = useLoad('/labs');
  const air = useLoad('/air');
  const plans = useLoad('/plans');
  const [saveError, setSaveError] = useState(null);
  const [busy, setBusy] = useState(false);

  const all = [moods, habits, labs, air, plans];
  const failed = all.find((request) => request.error);
  if (failed) return <ErrorMessage error={failed.error} onRetry={() => all.forEach((request) => request.reload())} />;
  if (all.some((request) => !request.data)) return <Loading />;

  const todayMood = moods.data.find((item) => item.day === day);
  const doneHabits = habits.data.filter((habit) => habit.checks.includes(day)).length;
  const nextPlan = plans.data.find((plan) => !plan.is_done && plan.day >= day);
  const level = airLevel(air.data.aqi);

  // Labs are sorted by date, so the last result of each test is the newest one.
  const latest = MARKERS
    .map((marker) => ({ marker, result: labs.data.findLast((lab) => lab.marker === marker.value) }))
    .filter((item) => item.result);
  const outside = latest.filter(({ marker, result }) => rangeStatus(marker, result.value).key !== 'ok');

  async function pickMood(mood) {
    setBusy(true);
    setSaveError(null);
    try {
      await api.put(`/moods/${day}`, { mood, note: todayMood?.note ?? '' });
      moods.reload();
    } catch (err) {
      setSaveError(err);
    }
    setBusy(false);
  }

  return (
    <>
      <section className="hero">
        <div>
          <p>{formatDay(day)}</p>
          <h1>{t('Hello, {name}', { name: user.name.split(' ')[0] })}</h1>
          <p>{t(level.advice)}</p>
        </div>
        <Link to="/air" className="hero-air">
          <strong>{air.data.aqi}</strong>
          <span>{t('US AQI in Almaty')}{air.data.source === 'sample' && ` (${t('sample data')})`}</span>
        </Link>
      </section>

      <section className="card">
        <h2>{t('How do you feel today?')}</h2>
        <ErrorMessage error={saveError} />
        <MoodPicker value={todayMood?.mood} onPick={pickMood} disabled={busy} />
      </section>

      <div className="grid two">
        <DayIndex mood={todayMood?.mood} done={doneHabits} all={habits.data.length} aqi={air.data.aqi} />
        <section className="card">
          <div className="card-head">
            <h2>{t('Habits today')}</h2>
            <Link to="/habits">{t('Open habits')}</Link>
          </div>
          <p>{habits.data.length ? t('{done} of {all} done', { done: doneHabits, all: habits.data.length }) : t('Add your first small habit.')}</p>
          <div className="card-head">
            <h2>{t('Next plan')}</h2>
            <Link to="/doctor">{t('Open the calendar')}</Link>
          </div>
          <p>{nextPlan ? `${formatShort(nextPlan.day)}${nextPlan.time ? `, ${nextPlan.time}` : ''}: ${nextPlan.title}` : t('No visits or checks planned.')}</p>
        </section>
      </div>

      <div className="grid three">
        <Link to="/mood" className="card tile mind">
          <span className="tile-name">{t('Mind')}</span>
          <strong>{todayMood ? t(moodOf(todayMood.mood).label) : t('Not marked yet')}</strong>
          <span>{t('Days marked this month: {count}', { count: moods.data.length })}</span>
        </Link>
        <Link to="/body" className="card tile body">
          <span className="tile-name">{t('Body')}</span>
          <strong>{latest.length === 0 ? t('No results yet') : outside.length === 0 ? t('All in range') : t('Outside the range: {count}', { count: outside.length })}</strong>
          <span>{outside.length > 0 ? outside.map(({ marker }) => t(marker.label)).join(', ') : t('Based on your last blood tests')}</span>
        </Link>
        <Link to="/air" className="card tile clean">
          <span className="tile-name">{t('Air')}</span>
          <strong>{formatWindow(air.data.clean_window)}</strong>
          <span>{t('The cleanest time in the next 24 hours, about {aqi} AQI', { aqi: air.data.clean_window.average })}</span>
        </Link>
      </div>

      <div className="grid modules">
        {MENU.filter((item) => item.about).map((item) => (
          <Link key={item.to} to={item.to} className="card module">
            <span className="module-icon"><Icon name={item.icon} /></span>
            <span><strong>{t(item.label)}</strong><small>{t(item.about)}</small></span>
          </Link>
        ))}
      </div>
    </>
  );
}
