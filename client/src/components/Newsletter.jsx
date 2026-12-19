import { useState } from 'react';
import toast from 'react-hot-toast';
import { api, errMsg } from '../services/api';
export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const r = await api.post('/newsletter/subscribe', { email }); toast.success(r.data.message); setEmail(''); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <section className="bg-choco py-14 text-cream">
      <div className="container-x text-center">
        <h2 className="text-3xl font-bold">Join the Sweet Club</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-cream/80">Get exclusive offers, new arrivals and festive collections straight to your inbox.</p>
        <form onSubmit={submit} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" className="input flex-1 text-choco" />
          <button disabled={busy} className="btn-gold">{busy ? 'Subscribing…' : 'Subscribe'}</button>
        </form>
      </div>
    </section>
  );
}
