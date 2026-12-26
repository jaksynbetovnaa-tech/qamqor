// A breathing timer for 3 minutes.
import { useEffect, useState } from 'react';
import { t } from '../i18n.js';

const TOTAL_SECONDS = 180;

const EXERCISES = {
  box: { label: 'Box 4-4-4-4', steps: [['Breathe in', 4], ['Hold', 4], ['Breathe out', 4], ['Hold', 4]] },
  calm: { label: 'Calm 4-7-8', steps: [['Breathe in', 4], ['Hold', 7], ['Breathe out', 8]] },
};

// Finds the current step from the number of seconds that have passed.
function currentStep(steps, seconds) {
  const length = steps.reduce((sum, [, time]) => sum + time, 0);
  let rest = seconds % length;
  for (const [index, [label, time]] of steps.entries()) {
    if (rest < time) {
      const isBig = label === 'Breathe in' || (label === 'Hold' && index === 1);
      return { label, time, left: time - rest, isBig };
    }
    rest -= time;
  }
}

export default function BreathTimer() {
  const [exercise, setExercise] = useState('box');
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer); // stop the timer when the user pauses or leaves
  }, [running]);

  const finished = seconds >= TOTAL_SECONDS;
  useEffect(() => { if (finished) setRunning(false); }, [finished]);

  const step = currentStep(EXERCISES[exercise].steps, seconds);
  const left = Math.max(0, TOTAL_SECONDS - seconds);
  const started = seconds > 0 || running;

  function choose(name) {
    setExercise(name);
    setSeconds(0);
    setRunning(false);
  }

  return (
    <section className="card breath">
      <div className="chips" role="group" aria-label={t('Exercise')}>
        {Object.entries(EXERCISES).map(([name, item]) => (
          <button key={name} type="button" aria-pressed={exercise === name} onClick={() => choose(name)}>{t(item.label)}</button>
        ))}
      </div>
      <div className="orb-space">
        <div className="orb" style={{ transform: `scale(${running && step.isBig ? 1.5 : 1})`, transitionDuration: `${step.time}s` }} />
        <div className="orb-text">
          <strong>{finished ? t('Well done') : started ? t(step.label) : t('Ready?')}</strong>
          <span>{started && !finished ? step.left : ''}</span>
        </div>
      </div>
      <p className="muted">{t('Time left:')} {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
      <div className="row">
        {!finished && <button type="button" className="button primary" onClick={() => setRunning(!running)}>{running ? t('Pause') : started ? t('Continue') : t('Start')}</button>}
        {started && <button type="button" className="button" onClick={() => choose(exercise)}>{t('Start again')}</button>}
      </div>
      <p className="muted">{t('If you feel dizzy, stop and breathe as usual.')}</p>
    </section>
  );
}
