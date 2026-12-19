import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, errMsg } from '../services/api';
import { AuthCard } from './Login';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    try { await api.post('/auth/forgot-password', { email }); setSent(true); } catch (er) { toast.error(errMsg(er)); }
  };
  return (
    <AuthCard title="Forgot Password" sub="We'll email you a reset link">
      {sent ? <p className="mt-6 rounded-lg bg-green-50 p-4 text-sm text-green-800">If an account exists for <b>{email}</b>, a reset link has been sent. It is valid for 30 minutes.</p> : (
        <form onSubmit={submit} className="mt-6 space-y-4"><div><label className="label">Email</label><input type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div><button className="btn-primary w-full">Send reset link</button></form>
      )}
      <p className="mt-5 text-center text-sm"><Link to="/login" className="text-caramel">Back to login</Link></p>
    </AuthCard>
  );
}
