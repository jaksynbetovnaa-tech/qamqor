// Blood test results: choose a test, see its history, add, change and delete values.
import { useState } from 'react';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { MARKERS, markerOf, rangeStatus } from '../data.js';
import { formatShort, today } from '../dates.js';
import { Empty, ErrorMessage, Loading } from '../components/Feedback.jsx';
import Field from '../components/Field.jsx';
import LineChart from '../components/LineChart.jsx';
import { t } from '../i18n.js';

export default function BodyPage() {
  const { data, error, setError, reload } = useLoad('/labs');
  const [selected, setSelected] = useState('ferritin');
  const [editing, setEditing] = useState(null); // null, 'new' or a saved result

  if (!data) return error ? <ErrorMessage error={error} onRetry={reload} /> : <Loading text={t('Loading your results')} />;

  const marker = markerOf(selected);
  const results = data.filter((lab) => lab.marker === selected);

  async function remove(lab) {
    if (!window.confirm(t('Delete this result?'))) return;
    try {
      await api.delete(`/labs/${lab.id}`);
      reload();
    } catch (err) {
      setError(err);
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>{t('Blood tests')}</h1>
        <button type="button" className="button primary" onClick={() => setEditing('new')}>{t('Add a result')}</button>
      </div>
      <ErrorMessage error={error} />
      {editing && (
        <LabForm
          key={editing.id ?? 'new'}
          lab={editing === 'new' ? null : editing}
          defaultMarker={selected}
          onClose={() => setEditing(null)}
          onSaved={(lab) => { setEditing(null); setSelected(lab.marker); reload(); }}
        />
      )}

      <div className="grid side-list">
        <div className="markers">
          {MARKERS.map((item) => {
            const last = data.findLast((lab) => lab.marker === item.value);
            const status = last && rangeStatus(item, last.value);
            return (
              <button key={item.value} type="button" aria-pressed={selected === item.value} onClick={() => setSelected(item.value)}>
                <strong>{t(item.label)}</strong>
                <span>{last ? `${last.value} ${t(item.unit)}` : t('No results')}</span>
                {status && <em className={`badge ${status.key}`}>{t(status.label)}</em>}
              </button>
            );
          })}
        </div>

        <section className="card">
          <h2>{t(marker.label)}</h2>
          <p>{t(marker.about)} {t('Typical range:')} {marker.min}–{marker.max} {t(marker.unit)}.</p>
          {results.length === 0 ? <Empty title={t('No results yet')}>{t('Add a value from your laboratory report.')}</Empty> : (
            <>
              <LineChart
                title={`${t(marker.label)}, ${t(marker.unit)}`}
                points={results.map((lab) => ({ label: formatShort(lab.measured_on), value: lab.value }))}
                range={marker}
                labelEvery={Math.ceil(results.length / 4)}
                showValues
              />
              <ul className="rows">
                {results.toReversed().map((lab) => (
                  <li key={lab.id}>
                    <span>{formatShort(lab.measured_on)}</span>
                    <strong>{lab.value} {t(marker.unit)}</strong>
                    <button type="button" className="link" onClick={() => setEditing(lab)}>{t('Edit')}</button>
                    <button type="button" className="link red" onClick={() => remove(lab)}>{t('Delete')}</button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="notice">{t('Qamqor does not make a diagnosis. Laboratories use different ranges, so please show your results to a doctor.')}</p>
        </section>
      </div>
    </>
  );
}

function LabForm({ lab, defaultMarker, onClose, onSaved }) {
  const [form, setForm] = useState({
    marker: lab?.marker ?? defaultMarker,
    value: lab?.value ?? '',
    measured_on: lab?.measured_on ?? today(),
  });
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
    const body = { ...form, value: Number(form.value) }; // an <input> always gives text
    try {
      onSaved(lab ? await api.put(`/labs/${lab.id}`, body) : await api.post('/labs', body));
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{lab ? t('Edit the result') : t('New result')}</h2>
      <ErrorMessage error={error} />
      <div className="grid three">
        <Field label={t('Test')} as="select" {...field('marker')}>
          {MARKERS.map((item) => <option key={item.value} value={item.value}>{t(item.label)}</option>)}
        </Field>
        <Field label={`${t('Value')}, ${t(markerOf(form.marker).unit)}`} type="number" step="0.01" min="0.01" max="9999" {...field('value')} />
        <Field label={t('Date of the test')} type="date" max={today()} {...field('measured_on')} />
      </div>
      <div className="row">
        <button className="button primary" disabled={saving}>{saving ? t('Saving…') : t('Save')}</button>
        <button type="button" className="button" onClick={onClose}>{t('Cancel')}</button>
      </div>
    </form>
  );
}
