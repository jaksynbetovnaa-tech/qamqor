// Habits: add, rename, delete and mark the last 7 days.
import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { addDays, formatDay, today, weekday } from '../dates.js';
import { t } from '../i18n.js';
import Challenge from '../components/Challenge.jsx';
import { Empty, ErrorMessage, Loading } from '../components/Feedback.jsx';

export default function HabitsPage() {
  const day = today();
  const { data, error, setError, reload } = useLoad(`/habits?day=${day}`);
  const challenge = useLoad(`/challenge?day=${day}`);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const week = [-6, -5, -4, -3, -2, -1, 0].map((step) => addDays(day, step));

  if (!data) return error ? <ErrorMessage error={error} onRetry={reload} /> : <Loading />;

  // Does the action, then loads the fresh list.
  async function run(action) {
    setBusy(true);
    try {
      await action();
      reload();
      challenge.reload(); // the points have changed too
    } catch (err) {
      setError(err);
    }
    setBusy(false);
  }

  function add(event) {
    event.preventDefault();
    run(async () => {
      await api.post('/habits', { title });
      setTitle('');
    });
  }

  function rename(habit) {
    const next = window.prompt(t('New name of the habit'), habit.title);
    if (next !== null && next !== habit.title) run(() => api.patch(`/habits/${habit.id}`, { title: next }));
  }

  function remove(habit) {
    if (window.confirm(t('Delete "{title}"?', { title: habit.title }))) run(() => api.delete(`/habits/${habit.id}`));
  }

  function toggle(habit, date) {
    const path = `/habits/${habit.id}/checks/${date}`;
    run(() => (habit.checks.includes(date) ? api.delete(path) : api.put(path)));
  }

  return (
    <>
      <h1>{t('Small habits')}</h1>
      <ErrorMessage error={error} />
      <form className="card add-row" onSubmit={add}>
        <input aria-label={t('New habit')} placeholder={t('For example: walk for 20 minutes')} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={100} required />
        <button className="button primary" disabled={busy}>{t('Add a habit')}</button>
      </form>

      {data.length === 0 && <Empty title={t('No habits yet')}>{t('Start with one small habit. It is easier to keep.')}</Empty>}
      {data.map((habit) => (
        <section key={habit.id} className="card habit">
          <div>
            <h2>{habit.title}</h2>
            <p className="muted">{t('{count} of 7 days', { count: habit.checks.length })}</p>
            <div className="row">
              <button type="button" className="link" onClick={() => rename(habit)}>{t('Rename')}</button>
              <button type="button" className="link red" onClick={() => remove(habit)}>{t('Delete')}</button>
            </div>
          </div>
          <div className="week">
            {week.map((date) => (
              <button key={date} type="button" className={date === day ? 'today' : ''} aria-pressed={habit.checks.includes(date)} aria-label={`${habit.title}, ${formatDay(date)}`} disabled={busy} onClick={() => toggle(habit, date)}>
                <span>{weekday(date)}</span>
                {habit.checks.includes(date) ? '✓' : Number(date.slice(8))}
              </button>
            ))}
          </div>
        </section>
      ))}
      <ErrorMessage error={challenge.error} />
      {challenge.data && <Challenge data={challenge.data} onChanged={challenge.reload} onError={challenge.setError} />}
    </>
  );
}
