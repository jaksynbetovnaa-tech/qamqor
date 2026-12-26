import { MOODS } from '../data.js';
import { t } from '../i18n.js';

export default function MoodPicker({ value, onPick, disabled }) {
  return (
    <div className="moods" role="group" aria-label={t('Mood')}>
      {MOODS.map((mood) => (
        <button key={mood.value} type="button" aria-pressed={value === mood.value} disabled={disabled} onClick={() => onPick(mood.value)}>
          <span aria-hidden="true">{mood.emoji}</span>{t(mood.label)}
        </button>
      ))}
    </div>
  );
}
