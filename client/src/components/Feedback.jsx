// Loading, error and empty states used by every page.
import { t } from '../i18n.js';

export function Loading({ text = t('Loading') }) {
  return <div className="state" role="status"><span className="spinner" aria-hidden="true" />{text}…</div>;
}

export function ErrorMessage({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="error-box" role="alert">
      <span>{t(error.message)}</span>
      {onRetry && <button type="button" className="button small" onClick={onRetry}>{t('Try again')}</button>}
    </div>
  );
}

export function Empty({ title, children }) {
  return <div className="state"><strong>{title}</strong><p>{children}</p></div>;
}
