import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';
import { AuthCard } from './Login';

export default function ResetPassword() {
  const { token } = useParams();
  const { resetPassword } = useAuth();
  const nav = useNavigate();
  const [p, setP] = useState({ a: '', b: '' });
  const submit = async (e) => {
    e.preventDefault();
    if (p.a !== p.b) return toast.error('Passwords do not match');
    try { await resetPassword(token, p.a); toast.success('Password updated'); nav('/'); } catch (er) { toast.error(errMsg(er)); }
  };
  return (
    <AuthCard title="Reset Password" sub="Choose a new password">
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div><label className="label">New password</label><input type="password" minLength={6} required className="input" value={p.a} onChange={(e) => setP({ ...p, a: e.target.value })} /></div>
        <div><label className="label">Confirm password</label><input type="password" required className="input" value={p.b} onChange={(e) => setP({ ...p, b: e.target.value })} /></div>
        <button className="btn-primary w-full">Reset Password</button>
      </form>
    </AuthCard>
  );
}
