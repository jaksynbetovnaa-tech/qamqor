import { useState } from 'react';
import { t } from '../i18n.js';
import BreathTimer from '../components/BreathTimer.jsx';
import Helplines from '../components/Helplines.jsx';
import Meditation from '../components/Meditation.jsx';
import SoundPlayer from '../components/SoundPlayer.jsx';

export default function CalmPage() {
  const [tab, setTab] = useState('breath');
  return (
    <>
      <div className="page-head">
        <h1>{t('A calm minute')}</h1>
        <div className="chips" role="group" aria-label={t('Exercise')}>
          <button type="button" aria-pressed={tab === 'breath'} onClick={() => setTab('breath')}>{t('Breathing')}</button>
          <button type="button" aria-pressed={tab === 'meditation'} onClick={() => setTab('meditation')}>{t('Meditation')}</button>
        </div>
      </div>
      <div className="grid two">
        {tab === 'breath' ? <BreathTimer /> : <Meditation />}
        <div className="grid">
          <SoundPlayer />
          <Helplines />
        </div>
      </div>
    </>
  );
}
