import { useState } from 'react';
import toast from 'react-hot-toast';
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaWhatsapp } from 'react-icons/fa';
import { api, errMsg } from '../services/api';
import useSEO from '../hooks/useSEO';

export default function Contact() {
  useSEO('Contact Us | ChocoDelight');
  const [f, setF] = useState({ name: '', email: '', message: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const r = await api.post('/newsletter/contact', f); toast.success(r.data.message); setF({ name: '', email: '', message: '' }); } catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
  };
  const wa = import.meta.env.VITE_WHATSAPP_NUMBER || '919999999999';
  return (
    <div className="container-x py-14">
      <h1 className="text-center text-4xl font-bold">Contact Us</h1>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="card space-y-4 p-6 text-sm">
          <p className="flex gap-3"><FaMapMarkerAlt className="mt-1 text-caramel" /> 12 Cocoa Street, Bengaluru, Karnataka 560001</p>
          <p className="flex gap-3"><FaPhoneAlt className="mt-1 text-caramel" /> +91 99999 99999 (Mon–Sat, 10am–7pm)</p>
          <p className="flex gap-3"><FaEnvelope className="mt-1 text-caramel" /> hello@chocodelight.com</p>
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="btn-gold w-fit"><FaWhatsapp /> Chat on WhatsApp</a>
        </div>
        <form onSubmit={submit} className="card space-y-4 p-6">
          <div><label className="label">Name</label><input required className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div><label className="label">Email</label><input type="email" required className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div><label className="label">Message</label><textarea required minLength={5} rows="4" className="input" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
          <button disabled={busy} className="btn-primary">{busy ? 'Sending…' : 'Send Message'}</button>
        </form>
      </div>
    </div>
  );
}
