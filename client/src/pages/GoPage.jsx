import { useState } from 'react';
import { t } from '../i18n.js';
import Places from '../components/Places.jsx';
import Tours from '../components/Tours.jsx';

export default function GoPage() {
  const [tab, setTab] = useState('places');
  return (
    <>
      <div className="page-head">
        <h1>{t('Go to the mountains')}</h1>
        <div className="chips" role="group" aria-label={t('Choose')}>
          <button type="button" aria-pressed={tab === 'places'} onClick={() => setTab('places')}>{t('Places for a walk')}</button>
          <button type="button" aria-pressed={tab === 'tours'} onClick={() => setTab('tours')}>{t('Tours')}</button>
        </div>
      </div>
      {tab === 'places' ? <Places /> : <Tours />}
    </>
  );
}
