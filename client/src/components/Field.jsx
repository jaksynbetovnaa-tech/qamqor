// A labelled form field that shows the API's error for it.
import { useId } from 'react';
import { t } from '../i18n.js';

export default function Field({ label, error, as: Tag = 'input', children, ...props }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...props}>
        {children}
      </Tag>
      {error && <small id={`${id}-error`} className="field-error">{t(error)}</small>}
    </div>
  );
}
