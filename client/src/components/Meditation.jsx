// Short meditations: the text changes by itself, step after step.
import { useEffect, useState } from 'react';
import { t } from '../i18n.js';

const STEP_SECONDS = 25;

const MEDITATIONS = [
  {
    value: 'mountain',
    label: 'Mountain air',
    steps: [
      'Sit comfortably. Put your feet on the floor. You can close your eyes.',
      'Imagine a path at Medeu. It is quiet, and there is snow under your feet.',
      'Breathe in slowly. The air is cold and clean.',
      'Breathe out. Let your shoulders go down.',
      'Listen: far away there is a river. You do not need to hurry.',
      'Take one more deep breath and slowly come back to the room.',
    ],
  },
  {
    value: 'tests',
    label: 'Before test results',
    steps: [
      'Sit comfortably. It is normal to worry before results.',
      'Notice where the worry lives in your body: the chest, the stomach, the hands.',
      'Breathe in and give this place a little space.',
      'Say to yourself: a number on paper is information, and I can ask a doctor about it.',
      'Feel the chair under you. Right now you are safe.',
      'Think of one person you can call today. Slowly open your eyes.',
    ],
  },
  {
    value: 'study',
    label: 'Break from study',
    steps: [
      'Move away from the screen. Look at something far away.',
      'Lift your shoulders to your ears, hold, and let them drop.',
      'Relax your jaw and your forehead.',
      'Breathe in for four, breathe out for six.',
      'Let all tasks wait outside the door for one minute.',
      'Choose one small task to do next. Only one.',
    ],
  },
];

export default function Meditation() {
  const [active, setActive] = useState(MEDITATIONS[0]);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const total = active.steps.length * STEP_SECONDS;
  const finished = seconds >= total;
  useEffect(() => { if (finished) setRunning(false); }, [finished]);
  const stepNumber = Math.min(Math.floor(seconds / STEP_SECONDS), active.steps.length - 1);

  function choose(meditation) {
    setActive(meditation);
    setSeconds(0);
    setRunning(false);
  }

  return (
    <section className="card meditation">
      <div className="chips" role="group" aria-label={t('Meditation')}>
        {MEDITATIONS.map((item) => (
          <button key={item.value} type="button" aria-pressed={active.value === item.value} onClick={() => choose(item)}>{t(item.label)}</button>
        ))}
      </div>
      <p className="meditation-text" aria-live="polite">{finished ? t('Thank you for taking care of yourself.') : t(active.steps[stepNumber])}</p>
      <div className="progress"><span style={{ width: `${Math.min(100, (seconds / total) * 100)}%` }} /></div>
      <div className="row">
        {!finished && <button type="button" className="button primary" onClick={() => setRunning(!running)}>{running ? t('Pause') : seconds > 0 ? t('Continue') : t('Start')}</button>}
        {seconds > 0 && <button type="button" className="button" onClick={() => choose(active)}>{t('Start again')}</button>}
        <span className="muted">{t('2.5 minutes')}</span>
      </div>
    </section>
  );
}
