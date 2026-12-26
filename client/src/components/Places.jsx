// Places for a walk. The user can save them.
import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { t } from '../i18n.js';
import { ErrorMessage, Loading } from './Feedback.jsx';
import MountainArt from './MountainArt.jsx';

export default function Places() {
  const { data, error, setError, reload } = useLoad('/places');
  const [busyId, setBusyId] = useState(null);

  if (!data) return error ? <ErrorMessage error={error} onRetry={reload} /> : <Loading />;

  async function toggle(place) {
    setBusyId(place.id);
    try {
      await (place.saved ? api.delete(`/places/${place.id}/save`) : api.post(`/places/${place.id}/save`));
      reload();
    } catch (err) {
      setError(err);
    }
    setBusyId(null);
  }

  // Saved places come first.
  const places = data.filter((place) => place.is_nature).sort((a, b) => b.saved - a.saved);

  return (
    <>
      <ErrorMessage error={error} />
      <div className="grid three">
        {places.map((place) => (
          <article key={place.id} className="card place">
            <MountainArt number={place.id} />
            <h2>{t(place.name)}</h2>
            <p className="muted">{t(place.area)}</p>
            <p>{t(place.description)}</p>
            <button type="button" className={`button ${place.saved ? 'chosen' : ''}`} aria-pressed={place.saved} disabled={busyId === place.id} onClick={() => toggle(place)}>{place.saved ? t('In my list') : t('Save')}</button>
          </article>
        ))}
      </div>
    </>
  );
}
