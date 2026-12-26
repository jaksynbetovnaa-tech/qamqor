// Example tours. The user can take a place or give it back.
import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { formatDay, weekday } from '../dates.js';
import { locale, t } from '../i18n.js';
import { Empty, ErrorMessage, Loading } from './Feedback.jsx';
import MountainArt from './MountainArt.jsx';

export default function Tours() {
  const { data, error, setError, reload } = useLoad('/tours');
  const [busyId, setBusyId] = useState(null);

  if (!data) return error ? <ErrorMessage error={error} onRetry={reload} /> : <Loading />;

  async function toggle(tour) {
    setBusyId(tour.id);
    setError(null);
    try {
      await (tour.joined ? api.delete(`/tours/${tour.id}/book`) : api.post(`/tours/${tour.id}/book`));
    } catch (err) {
      setError(err);
    }
    reload(); // show the fresh number of places in any case
    setBusyId(null);
  }

  return (
    <>
      <p className="notice">{t('These are example tours for a study project. There is no payment and no real trip.')}</p>
      <ErrorMessage error={error} />
      {data.length === 0 && <Empty title={t('No tours now')}>{t('New tours will appear here.')}</Empty>}
      <div className="grid two">
        {data.map((tour) => {
          const left = tour.spots - tour.joined_count;
          return (
            <article key={tour.id} className="card place">
              <MountainArt number={tour.id + 6} />
              <h2>{t(tour.title)}</h2>
              <p className="muted">{weekday(tour.day)}, {formatDay(tour.day)}, {tour.start_time}</p>
              <p>{t(tour.description)}</p>
              <p><strong>{tour.price.toLocaleString(locale)} ₸</strong>, {t('free places: {left} of {all}', { left, all: tour.spots })}</p>
              <button type="button" className={`button ${tour.joined ? 'chosen' : 'primary'}`} disabled={busyId === tour.id || (left === 0 && !tour.joined)} onClick={() => toggle(tour)}>
                {tour.joined ? t('Give the place back') : left === 0 ? t('No places') : t('Take a place')}
              </button>
            </article>
          );
        })}
      </div>
    </>
  );
}
