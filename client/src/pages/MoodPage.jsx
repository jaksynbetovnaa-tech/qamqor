// Mood calendar: choose a day, mark a mood and write a note.
import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { moodOf } from '../data.js';
import { addDays, addMonths, formatDay, formatMonth, toDate, today } from '../dates.js';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import MoodPicker from '../components/MoodPicker.jsx';
import { t } from '../i18n.js';

// All days of the month, with empty cells before the first Monday.
function calendarCells(month) {
  const first = `${month}-01`;
  const emptyCells = (toDate(first).getDay() + 6) % 7; // Monday = 0
  const cells = Array(emptyCells).fill(null);
  for (let day = first; day.startsWith(month); day = addDays(day, 1)) cells.push(day);
  return cells;
}

export default function MoodPage() {
  const [day, setDay] = useState(today());
  const [month, setMonth] = useState(today().slice(0, 7));
  const { data, error, reload } = useLoad(`/moods?month=${month}`);

  function changeMonth(step) {
    const next = addMonths(month, step);
    setMonth(next);
    setDay(next === today().slice(0, 7) ? today() : `${next}-01`);
  }

  if (!data) return error ? <ErrorMessage error={error} onRetry={reload} /> : <Loading text={t('Loading the calendar')} />;

  return (
    <>
      <h1>{t('Mood calendar')}</h1>
      <ErrorMessage error={error} onRetry={reload} />
      <div className="grid two">
        <section className="card">
          <div className="card-head">
            <button type="button" className="icon-button" aria-label={t('Previous month')} onClick={() => changeMonth(-1)}>‹</button>
            <h2>{formatMonth(month)}</h2>
            <button type="button" className="icon-button" aria-label={t('Next month')} disabled={month === today().slice(0, 7)} onClick={() => changeMonth(1)}>›</button>
          </div>
          <div className="calendar">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((name) => <span key={name} className="muted">{t(name)}</span>)}
            {calendarCells(month).map((cell, index) => {
              if (!cell) return <span key={`empty-${index}`} />;
              const mood = moodOf(data.find((item) => item.day === cell)?.mood);
              return (
                <button key={cell} type="button" className={mood ? 'marked' : ''} aria-pressed={cell === day} aria-label={`${formatDay(cell)}${mood ? `, ${t(mood.label)}` : ''}`} disabled={cell > today()} onClick={() => setDay(cell)}>
                  {Number(cell.slice(8))}<span aria-hidden="true">{mood?.emoji}</span>
                </button>
              );
            })}
          </div>
        </section>
        {/* The key makes a new, clean form for every day */}
        <DayForm key={`${day}-${data.some((item) => item.day === day)}`} day={day} saved={data.find((item) => item.day === day)} onChanged={reload} />
      </div>
    </>
  );
}

function DayForm({ day, saved, onChanged }) {
  const [mood, setMood] = useState(saved?.mood);
  const [note, setNote] = useState(saved?.note ?? '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run(action, doneMessage) {
    setBusy(true);
    setError(null);
    try {
      await action();
      setMessage(doneMessage);
      onChanged();
    } catch (err) {
      setError(err);
    }
    setBusy(false);
  }

  function submit(event) {
    event.preventDefault();
    run(() => api.put(`/moods/${day}`, { mood, note }), t('Saved'));
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{formatDay(day)}</h2>
      <ErrorMessage error={error} />
      <MoodPicker value={mood} onPick={(value) => { setMood(value); setMessage(''); }} disabled={busy} />
      <div className="field">
        <label htmlFor="note">{t('What happened? (not required)')}</label>
        <textarea id="note" rows="4" maxLength="500" value={note} onChange={(event) => { setNote(event.target.value); setMessage(''); }} />
      </div>
      <div className="row">
        <button className="button primary" disabled={busy || !mood}>{t('Save the day')}</button>
        {saved && <button type="button" className="button danger" disabled={busy} onClick={() => run(() => api.delete(`/moods/${day}`), '')}>{t('Delete')}</button>}
        <span className="muted" role="status">{message}</span>
      </div>
    </form>
  );
}
