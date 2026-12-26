// One page for a doctor, built from the user's own records. It can be printed or saved as PDF.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLoad } from '../useLoad.js';
import { districtName, MARKERS, MOODS, moodOf, rangeStatus } from '../data.js';
import { addDays, addMonths, formatDay, formatShort, today } from '../dates.js';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import { t } from '../i18n.js';

export default function ReportPage() {
  const { user } = useAuth();
  const day = today();
  const month = day.slice(0, 7);
  const labs = useLoad('/labs');
  const thisMonth = useLoad(`/moods?month=${month}`);
  const lastMonth = useLoad(`/moods?month=${addMonths(month, -1)}`);
  const [question, setQuestion] = useState('');

  const all = [labs, thisMonth, lastMonth];
  const failed = all.find((request) => request.error);
  if (failed) return <ErrorMessage error={failed.error} onRetry={() => all.forEach((request) => request.reload())} />;
  if (all.some((request) => !request.data)) return <Loading text={t('Preparing the report')} />;

  const firstDay = addDays(day, -13);
  const moods = [...lastMonth.data, ...thisMonth.data].filter((item) => item.day >= firstDay);
  const counts = MOODS
    .map((mood) => ({ ...mood, days: moods.filter((item) => item.mood === mood.value).length }))
    .filter((mood) => mood.days > 0);
  const notes = moods.filter((item) => item.note);
  const tests = MARKERS
    .map((marker) => ({ marker, results: labs.data.filter((lab) => lab.marker === marker.value).slice(-3) }))
    .filter((test) => test.results.length > 0);

  return (
    <>
      <div className="page-head no-print">
        <h1>{t('Doctor report')}</h1>
        <button type="button" className="button primary" onClick={() => window.print()}>{t('Print or save as PDF')}</button>
      </div>
      <article className="card report">
        <header>
          <h2>{user.name}</h2>
          <p className="muted">{t('Personal notes from Qamqor')}, {formatDay(day)} {day.slice(0, 4)}. {t('Almaty')}, {districtName(user.district)}.</p>
        </header>

        <h3>{t('Blood tests')}</h3>
        {tests.length === 0 ? <p>{t('No results.')} <Link to="/body">{t('Add a result')}</Link></p> : (
          <div className="table-space">
            <table>
              <thead><tr><th>{t('Test')}</th><th>{t('Last results, old to new')}</th><th>{t('Typical range')}</th><th>{t('Now')}</th></tr></thead>
              <tbody>
                {tests.map(({ marker, results }) => (
                  <tr key={marker.value}>
                    <td>{t(marker.label)}, {t(marker.unit)}</td>
                    <td>{results.map((lab) => <span key={lab.id} className="result"><strong>{lab.value}</strong> ({formatShort(lab.measured_on)})</span>)}</td>
                    <td>{marker.min}–{marker.max}</td>
                    <td>{t(rangeStatus(marker, results.at(-1).value).label)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h3>{t('Mood in the last 14 days')}</h3>
        {counts.length === 0
          ? <p>{t('No marks.')} <Link to="/mood">{t('Open the calendar')}</Link></p>
          : <p>{counts.map((mood) => `${t(mood.label)}: ${mood.days}`).join(', ')}</p>}
        {notes.length > 0 && (
          <ul className="notes">
            {notes.map((item) => <li key={item.day}><strong>{formatDay(item.day)}, {t(moodOf(item.mood).label).toLowerCase()}.</strong> {item.note}</li>)}
          </ul>
        )}

        <h3>{t('My questions for the doctor')}</h3>
        <textarea aria-label={t('My questions for the doctor')} className="no-print" rows="3" placeholder={t('Write here before you print. This text is not saved.')} value={question} onChange={(event) => setQuestion(event.target.value)} />
        <p className="only-print">{question}</p>
        <p className="notice">{t('The patient typed these values. This page is not a medical document.')}</p>
      </article>
    </>
  );
}
