// The user's own calendar of doctor visits and regular health checks.
import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { formatShort, today } from '../dates.js';
import { t } from '../i18n.js';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import Field from '../components/Field.jsx';

const EMPTY = { kind: 'visit', title: '', day: today(), time: '09:00', place: '', is_done: false };

export default function DoctorPage() {
  const { data, error, setError, reload } = useLoad('/plans');
  const [editing, setEditing] = useState(null); // null, a new plan or a saved one

  if (!data) return error ? <ErrorMessage error={error} onRetry={reload} /> : <Loading />;

  async function run(action) {
    try {
      await action();
      reload();
    } catch (err) {
      setError(err);
    }
  }

  const toggle = (plan) => run(() => api.put(`/plans/${plan.id}`, { ...plan, is_done: !plan.is_done }));

  function remove(plan) {
    if (window.confirm(t('Delete "{title}"?', { title: plan.title }))) run(() => api.delete(`/plans/${plan.id}`));
  }

  const list = (kind) => (
    <ul className="plans">
      {data.filter((plan) => plan.kind === kind).map((plan) => {
        const isLate = !plan.is_done && plan.day < today();
        return (
          <li key={plan.id} className={plan.is_done ? 'done' : ''}>
            <input type="checkbox" aria-label={`${t('Done')}: ${plan.title}`} checked={plan.is_done} onChange={() => toggle(plan)} />
            <div>
              <strong>{plan.title}</strong>
              <span className={isLate ? 'late' : 'muted'}>
                {isLate && `${t('Date has passed')}: `}{formatShort(plan.day)}{plan.time && `, ${plan.time}`}{plan.place && `, ${plan.place}`}
              </span>
            </div>
            <button type="button" className="link" onClick={() => setEditing(plan)}>{t('Edit')}</button>
            <button type="button" className="link red" onClick={() => remove(plan)}>{t('Delete')}</button>
          </li>
        );
      })}
      {!data.some((plan) => plan.kind === kind) && <li className="muted">{t('Nothing here yet')}</li>}
    </ul>
  );

  return (
    <>
      <h1>{t('Visits and health checks')}</h1>
      <p className="notice">{t('This is your personal calendar. Qamqor does not send anything to a clinic, so please book the visit yourself.')}</p>
      <ErrorMessage error={error} />
      {editing && (
        <PlanForm key={editing.id ?? editing.kind} plan={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />
      )}
      <div className="grid two">
        <section className="card">
          <div className="card-head">
            <h2>{t('Doctor visits')}</h2>
            <button type="button" className="button small" onClick={() => setEditing(EMPTY)}>{t('Add a visit')}</button>
          </div>
          {list('visit')}
        </section>
        <section className="card">
          <div className="card-head">
            <h2>{t('Health checks')}</h2>
            <button type="button" className="button small" onClick={() => setEditing({ ...EMPTY, kind: 'check', time: null })}>{t('Add a check')}</button>
          </div>
          {list('check')}
        </section>
      </div>
    </>
  );
}

function PlanForm({ plan, onClose, onSaved }) {
  const [form, setForm] = useState(plan);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const isVisit = plan.kind === 'visit';

  const field = (name) => ({
    name,
    value: form[name] ?? '',
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    error: error?.fields?.[name],
  });

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await (plan.id ? api.put(`/plans/${plan.id}`, form) : api.post('/plans', form));
      onSaved();
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{isVisit ? t('Doctor visit') : t('Health check')}</h2>
      <ErrorMessage error={error} />
      <Field label={isVisit ? t('Doctor and reason') : t('What to check')} {...field('title')} maxLength={100} required />
      <div className="grid three">
        <Field label={t('Date')} type="date" {...field('day')} required />
        {isVisit && <Field label={t('Time')} type="time" {...field('time')} />}
        {isVisit && <Field label={t('Clinic')} {...field('place')} maxLength={100} />}
      </div>
      <div className="row">
        <button className="button primary" disabled={saving}>{saving ? t('Saving…') : t('Save')}</button>
        <button type="button" className="button" onClick={onClose}>{t('Cancel')}</button>
      </div>
    </form>
  );
}
