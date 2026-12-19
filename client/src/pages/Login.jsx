import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';
import useSEO from '../hooks/useSEO';

export function AuthCard({ title, sub, children }) {
  return (
    <div className="container-x py-14"><div className="card mx-auto max-w-md p-8">
      <h1 className="text-center text-3xl font-bold">{title}</h1><p className="mt-1 text-center text-sm text-cocoa">{sub}</p>{children}
    </div></div>
  );
}

export default function Login() {
  useSEO('Login | ChocoDelight');
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await login(f.email, f.password); toast.success('Welcome back!'); nav(loc.state?.from || '/', { replace: true }); }
    catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
  };
  return (
    <AuthCard title="Welcome Back" sub="Login to your ChocoDelight account">
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div><label className="label">Email</label><input type="email" required className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="label">Password</label><input type="password" required className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <div className="text-right text-xs"><Link to="/forgot-password" className="text-caramel">Forgot password?</Link></div>
        <button disabled={busy} className="btn-primary w-full">{busy ? 'Logging in…' : 'Login'}</button>
      </form>
      <p className="mt-5 text-center text-sm">New here? <Link to="/register" state={loc.state} className="font-medium text-caramel">Create an account</Link></p>
    </AuthCard>
  );
}
