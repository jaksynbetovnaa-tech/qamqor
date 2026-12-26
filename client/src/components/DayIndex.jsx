// A ring with the day index (0 to 100) and the three parts it is made of.
import { dayIndex } from '../data.js';
import { t } from '../i18n.js';

const LENGTH = 2 * Math.PI * 42; // the length of the ring

export default function DayIndex(props) {
  const { total, parts } = dayIndex(props);
  return (
    <section className="card day-index">
      <svg viewBox="0 0 100 100" role="img" aria-label={`${t('Day index')}: ${total}`}>
        <circle cx="50" cy="50" r="42" className="ring-back" />
        <circle cx="50" cy="50" r="42" className="ring" strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - total / 100)} transform="rotate(-90 50 50)" />
        <text x="50" y="59" textAnchor="middle">{total}</text>
      </svg>
      <div>
        <h2>{t('Day index')}</h2>
        {parts.map((part) => (
          <div key={part.label} className="part">
            <span>{t(part.label)}</span>
            <div className="progress"><span style={{ width: `${part.score ?? 0}%` }} /></div>
            <span>{part.score ?? '–'}</span>
          </div>
        ))}
        <p className="muted">{t('The average of three numbers. It is not a medical score.')}</p>
      </div>
    </section>
  );
}
