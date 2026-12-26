// Points for habits and a table of people who joined the challenge.
import { useState } from 'react';
import { api } from '../api.js';
import { t } from '../i18n.js';

export default function Challenge({ data, onChanged, onError }) {
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      await (data.joined ? api.delete('/challenge/me') : api.put('/challenge/me'));
      onChanged();
    } catch (err) {
      onError(err);
    }
    setBusy(false);
  }

  return (
    <section className="card">
      <div className="card-head">
        <h2>{t('Week challenge')}</h2>
        <strong className="points">{t('My points: {points}', { points: data.points })}</strong>
      </div>
      <p className="muted">{t('One marked habit gives 10 points, up to 5 habits a day. The table shows the last 7 days.')}</p>
      <ol className="top">
        {data.top.map((person, index) => (
          <li key={`${person.name}-${index}`} className={person.is_me ? 'me' : ''}>
            <span>{index + 1}</span>
            <strong>{person.name}{person.is_me && ` (${t('me')})`}</strong>
            <span>{person.points}</span>
          </li>
        ))}
      </ol>
      <div className="row">
        <button type="button" className={`button ${data.joined ? '' : 'primary'}`} disabled={busy} onClick={toggle}>{data.joined ? t('Leave the challenge') : t('Join the challenge')}</button>
        <span className="muted">{t('Others will see only your first name and points.')}</span>
      </div>
    </section>
  );
}
