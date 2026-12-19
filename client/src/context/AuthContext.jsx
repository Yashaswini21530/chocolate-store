import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('cd_token'));

  useEffect(() => {
    if (!localStorage.getItem('cd_token')) return;
    api.get('/auth/me').then((r) => setUser(r.data.data)).catch(() => localStorage.removeItem('cd_token')).finally(() => setLoading(false));
  }, []);

  const handle = (r) => { localStorage.setItem('cd_token', r.data.data.token); setUser(r.data.data.user); return r.data.data.user; };
  const login = useCallback((email, password) => api.post('/auth/login', { email, password }).then(handle), []);
  const register = useCallback((body) => api.post('/auth/register', body).then(handle), []);
  const resetPassword = useCallback((token, password) => api.post(`/auth/reset-password/${token}`, { password }).then(handle), []);
  const logout = useCallback(() => { localStorage.removeItem('cd_token'); setUser(null); }, []);
  return <Ctx.Provider value={{ user, setUser, loading, login, register, resetPassword, logout }}>{children}</Ctx.Provider>;
}
