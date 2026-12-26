// People the user takes care of, with advice for the air right now.
import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { AGE_GROUPS, DISTRICTS, districtName, familyAdvice } from '../data.js';
import { formatWindow } from '../dates.js';
import { t } from '../i18n.js';
import { Empty, ErrorMessage, Loading } from '../components/Feedback.jsx';
import Field from '../components/Field.jsx';

const EMPTY = { name: '', age_group: 'child', is_sensitive: false, district: 'Almaly' };

export default function FamilyPage() {
  const family = useLoad('/family');
  const air = useLoad('/air');
  const [editing, setEditing] = useState(null); // null, EMPTY or a saved person

  const error = family.error ?? air.error;
  if (!family.data || !air.data) {
    return error ? <ErrorMessage error={error} onRetry={() => { family.reload(); air.reload(); }} /> : <Loading />;
  }

  async function remove(person) {
    if (!window.confirm(t('Delete {name} from the list?', { name: person.name }))) return;
    try {
      await api.delete(`/family/${person.id}`);
      family.reload();
    } catch (err) {
      family.setError(err);
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>{t('My family')}</h1>
        <button type="button" className="button primary" onClick={() => setEditing(EMPTY)}>{t('Add a person')}</button>
      </div>
      <ErrorMessage error={error} />
      {editing && (
        <PersonForm key={editing.id ?? 'new'} person={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); family.reload(); }} />
      )}
      <p>
        {t('Air in Almaty now: {aqi} AQI. The cleanest time in the next 24 hours: {time}.', { aqi: air.data.aqi, time: formatWindow(air.data.clean_window) })}
        {air.data.source === 'sample' && ` (${t('sample data')})`}
      </p>
      {family.data.length === 0 && <Empty title={t('Nobody here yet')}>{t('Add a child, a parent or another close person.')}</Empty>}
      <div className="grid three">
        {family.data.map((person) => {
          const advice = familyAdvice(person, air.data.aqi);
          return (
            <article key={person.id} className="card person">
              <div className="card-head">
                <h2>{person.name}</h2>
                <span className={`badge ${advice.key}`}>{t(advice.label)}</span>
              </div>
              <p className="muted">
                {t(AGE_GROUPS.find((group) => group.value === person.age_group).label)}, {districtName(person.district)}
                {person.is_sensitive && `, ${t('sensitive to smog').toLowerCase()}`}
              </p>
              <p>{t(advice.text)}</p>
              <div className="row">
                <button type="button" className="link" onClick={() => setEditing(person)}>{t('Edit')}</button>
                <button type="button" className="link red" onClick={() => remove(person)}>{t('Delete')}</button>
              </div>
            </article>
          );
        })}
      </div>
      <p className="notice">{t('This is general advice for the whole city. A doctor knows better what a sick person needs.')}</p>
    </>
  );
}

function PersonForm({ person, onClose, onSaved }) {
  const [form, setForm] = useState(person);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const field = (name) => ({
    name,
    value: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    error: error?.fields?.[name],
    required: true,
  });

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await (person.id ? api.put(`/family/${person.id}`, form) : api.post('/family', form));
      onSaved();
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{person.id ? t('Edit the person') : t('New person')}</h2>
      <ErrorMessage error={error} />
      <div className="grid three">
        <Field label={t('Name')} {...field('name')} maxLength={80} />
        <Field label={t('Age')} as="select" {...field('age_group')}>
          {AGE_GROUPS.map((group) => <option key={group.value} value={group.value}>{t(group.label)}</option>)}
        </Field>
        <Field label={t('District')} as="select" {...field('district')}>
          {DISTRICTS.map((district) => <option key={district} value={district}>{districtName(district)}</option>)}
        </Field>
      </div>
      <label className="check">
        <input type="checkbox" checked={form.is_sensitive} onChange={(event) => setForm({ ...form, is_sensitive: event.target.checked })} />
        {t('Sensitive to smog (for example, asthma)')}
      </label>
      <div className="row">
        <button className="button primary" disabled={saving}>{saving ? t('Saving…') : t('Save')}</button>
        <button type="button" className="button" onClick={onClose}>{t('Cancel')}</button>
      </div>
    </form>
  );
}
