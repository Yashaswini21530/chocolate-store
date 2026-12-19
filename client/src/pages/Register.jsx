import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';
import { AuthCard } from './Login';
import useSEO from '../hooks/useSEO';

export default function Register() {
  useSEO('Create Account | ChocoDelight');
  const { register } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    if (f.password !== f.confirm) return toast.error('Passwords do not match');
    setBusy(true);
    try { await register({ name: f.name, email: f.email, phone: f.phone, password: f.password }); toast.success('Account created!'); nav(loc.state?.from || '/', { replace: true }); }
    catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
  };
  return (
    <AuthCard title="Create Account" sub="Join ChocoDelight and enjoy sweet rewards">
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div><label className="label">Full name</label><input required className="input" value={f.name} onChange={set('name')} /></div>
        <div><label className="label">Email</label><input type="email" required className="input" value={f.email} onChange={set('email')} /></div>
        <div><label className="label">Phone</label><input className="input" value={f.phone} onChange={set('phone')} /></div>
        <div><label className="label">Password (min 6 characters)</label><input type="password" minLength={6} required className="input" value={f.password} onChange={set('password')} /></div>
        <div><label className="label">Confirm password</label><input type="password" required className="input" value={f.confirm} onChange={set('confirm')} /></div>
        <button disabled={busy} className="btn-primary w-full">{busy ? 'Creating…' : 'Register'}</button>
      </form>
      <p className="mt-5 text-center text-sm">Already registered? <Link to="/login" className="font-medium text-caramel">Login</Link></p>
    </AuthCard>
  );
}
