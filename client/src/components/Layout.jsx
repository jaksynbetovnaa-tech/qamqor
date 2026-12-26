// The frame of every page: side menu on a computer, bottom menu on a phone.
// <Outlet /> is the place of the current page.
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { districtName } from '../data.js';
import { t } from '../i18n.js';
import Icon from './Icon.jsx';
import LanguageButton from './LanguageButton.jsx';

// "phone" marks the pages that are also in the bottom menu.
export const MENU = [
  { to: '/', icon: 'home', label: 'Home', phone: true },
  { to: '/mood', icon: 'mood', label: 'Mood', about: 'Calendar and notes', phone: true },
  { to: '/chat', icon: 'chat', label: 'Support chat', about: 'Write how you feel' },
  { to: '/calm', icon: 'breath', label: 'Calm', about: 'Breath, meditation, sounds' },
  { to: '/body', icon: 'body', label: 'Body', about: 'Blood test results', phone: true },
  { to: '/doctor', icon: 'doctor', label: 'Doctor', about: 'Visits and health checks' },
  { to: '/air', icon: 'air', label: 'Air', about: 'Forecast and city map', phone: true },
  { to: '/family', icon: 'family', label: 'Family', about: 'Advice for close people' },
  { to: '/go', icon: 'go', label: 'Go', about: 'Walks and tours' },
  { to: '/habits', icon: 'habits', label: 'Habits', about: 'Small steps and points', phone: true },
  { to: '/report', icon: 'report', label: 'Report', about: 'One page for a doctor' },
];

function switchTheme() {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('qamqor_theme', theme);
}

export default function Layout() {
  const { user, logout } = useAuth();
  useState(() => { document.documentElement.dataset.theme = localStorage.getItem('qamqor_theme') ?? 'light'; });

  return (
    <div className="shell">
      <aside className="side">
        <Link to="/" className="logo"><img src="/favicon.svg" alt="" width="40" height="40" />Qamqor</Link>
        <nav aria-label={t('Main menu')}>
          {MENU.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'}><Icon name={item.icon} />{t(item.label)}</NavLink>
          ))}
        </nav>
        <div className="side-user">
          <strong>{user.name}</strong>
          <span className="muted">{districtName(user.district)}</span>
        </div>
      </aside>

      <div className="content">
        <header className="topbar">
          <Link to="/" className="logo phone-only"><img src="/favicon.svg" alt="" width="34" height="34" />Qamqor</Link>
          <span className="push" />
          <LanguageButton />
          <button type="button" className="icon-button" aria-label={t('Light or dark colours')} onClick={switchTheme}><Icon name="moon" /></button>
          <button type="button" className="button small" onClick={logout}>{t('Log out')}</button>
        </header>
        <main><Outlet /></main>
      </div>

      <nav className="bottom" aria-label={t('Phone menu')}>
        {MENU.filter((item) => item.phone).map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'}><Icon name={item.icon} />{t(item.label)}</NavLink>
        ))}
      </nav>
    </div>
  );
}
