// Keeps the logged-in user and shares it with every component.
import { createContext, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(tokenStore.get()));

  function logout() {
    tokenStore.clear();
    setUser(null);
  }

  // After a page reload: if a token is saved, ask the API who it belongs to.
  useEffect(() => {
    window.addEventListener('session-expired', logout);
    if (tokenStore.get()) {
      api.get('/auth/me').then(setUser).catch(() => {}).finally(() => setChecking(false));
    }
    return () => window.removeEventListener('session-expired', logout);
  }, []);

  // action is 'login' or 'register'
  async function authenticate(action, form) {
    const result = await api.post(`/auth/${action}`, form);
    tokenStore.set(result.token);
    setUser(result.user);
  }

  return (
    <AuthContext.Provider value={{ user, checking, authenticate, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
