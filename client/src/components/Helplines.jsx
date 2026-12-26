// Free helplines in Kazakhstan. Shown on the chat and calm pages.
import { t } from '../i18n.js';

export default function Helplines() {
  return (
    <section className="card">
      <h2>{t('Talk to a person')}</h2>
      <p>{t('If things feel too heavy, you do not have to handle it alone. These lines are free and work day and night.')}</p>
      <ul className="help">
        <li><a href="tel:150">150</a><span>{t('Helpline for children and young people')}</span></li>
        <li><a href="tel:111">111</a><span>{t('State contact centre: family, women and children')}</span></li>
        <li><a href="tel:112">112</a><span>{t('Emergency, if someone is in danger now')}</span></li>
      </ul>
    </section>
  );
}
