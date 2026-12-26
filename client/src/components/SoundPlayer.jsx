import { useEffect, useRef, useState } from 'react';
import { SOUNDS, playSound } from '../sounds.js';
import { t } from '../i18n.js';

export default function SoundPlayer() {
  const [playing, setPlaying] = useState(null); // the name of the sound
  const [volume, setVolume] = useState(0.4);
  const player = useRef(null);

  useEffect(() => () => player.current?.stop(), []); // silence when the user leaves the page

  function toggle(name) {
    player.current?.stop();
    player.current = playing === name ? null : playSound(name, volume);
    setPlaying(playing === name ? null : name);
  }

  function changeVolume(event) {
    const value = Number(event.target.value);
    setVolume(value);
    player.current?.setVolume(value);
  }

  return (
    <section className="card">
      <h2>{t('Calm sounds')}</h2>
      <p className="muted">{t('You can play a sound together with breathing or meditation.')}</p>
      <div className="sounds">
        {SOUNDS.map((sound) => (
          <button key={sound.value} type="button" aria-pressed={playing === sound.value} onClick={() => toggle(sound.value)}>
            <span aria-hidden="true">{sound.icon}</span>
            {t(sound.label)}
            <small>{playing === sound.value ? t('Stop') : t('Play')}</small>
          </button>
        ))}
      </div>
      <label className="volume">{t('Volume')}<input type="range" min="0" max="1" step="0.05" value={volume} onChange={changeVolume} /></label>
    </section>
  );
}
