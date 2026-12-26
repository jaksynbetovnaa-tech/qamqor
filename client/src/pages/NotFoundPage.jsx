import { Link } from 'react-router-dom';
import { t } from '../i18n.js';

export default function NotFoundPage() {
  return <div className="state"><strong>{t('This page does not exist')}</strong><p><Link to="/">{t('Go home')}</Link></p></div>;
}
