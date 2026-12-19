import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { adminApi } from '../services/api';

const Ctx = createContext(null);
export const useAdminAuth = () => useContext(Ctx);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('cd_admin_token'));
  useEffect(() => {
    if (!localStorage.getItem('cd_admin_token')) return;
    adminApi.get('/admin/me').then((r) => setAdmin(r.data.data)).catch(() => localStorage.removeItem('cd_admin_token')).finally(() => setLoading(false));
  }, []);
  const login = useCallback(async (email, password) => {
    const r = await adminApi.post('/admin/login', { email, password });
    localStorage.setItem('cd_admin_token', r.data.data.token);
    setAdmin(r.data.data.admin);
  }, []);
  const logout = useCallback(() => { localStorage.removeItem('cd_admin_token'); setAdmin(null); }, []);
  const can = useCallback((p) => !!admin && (admin.permissions.includes('*') || admin.permissions.includes(p)), [admin]);
  return <Ctx.Provider value={{ admin, loading, login, logout, can }}>{children}</Ctx.Provider>;
}
