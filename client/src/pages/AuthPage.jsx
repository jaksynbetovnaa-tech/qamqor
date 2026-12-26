// One page for both login and registration; "mode" decides which.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { DISTRICTS, districtName } from '../data.js';
import Field from '../components/Field.jsx';
import { ErrorMessage } from '../components/Feedback.jsx';
import LanguageButton from '../components/LanguageButton.jsx';
import { t } from '../i18n.js';

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { authenticate } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', district: 'Almaly' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  // Settings that every field needs: its value, what to do on change, its error.
  const field = (name) => ({
    name,
    value: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    error: error?.fields?.[name],
    required: true,
  });

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await authenticate(mode, form); // on success App shows the home page
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <section className="auth-side">
        <div className="logo"><img src="/favicon.svg" alt="" width="46" height="46" />Qamqor</div>
        <h1>{t('Care for your mind, body and the air you breathe')}</h1>
        <p>{t('Qamqor means “care” in Kazakh. Keep your mood, blood tests and habits in one place, and know when the air in Almaty is clean.')}</p>
      </section>
      <section className="auth-main">
        <LanguageButton />
        <form onSubmit={submit} className="form">
          <h2>{isLogin ? t('Log in') : t('Create an account')}</h2>
          <ErrorMessage error={error} />
          {!isLogin && <Field label={t('Name')} {...field('name')} autoComplete="name" maxLength={80} />}
          <Field label={t('Email')} type="email" {...field('email')} autoComplete="email" />
          <Field label={isLogin ? t('Password') : t('Password, 8 characters or more')} type="password" {...field('password')} autoComplete={isLogin ? 'current-password' : 'new-password'} />
          {!isLogin && (
            <Field label={t('Your district in Almaty')} as="select" {...field('district')}>
              {DISTRICTS.map((district) => <option key={district} value={district}>{districtName(district)}</option>)}
            </Field>
          )}
          <button className="button primary" disabled={busy}>{busy ? t('Please wait…') : isLogin ? t('Log in') : t('Create account')}</button>
          <p className="muted">
            {isLogin ? t('New here?') : t('Already registered?')}{' '}
            <Link to={isLogin ? '/register' : '/login'}>{isLogin ? t('Create an account') : t('Log in')}</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
