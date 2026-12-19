import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useSEO from '../hooks/useSEO';

export default function TrackOrder() {
  useSEO('Track Your Order | ChocoDelight');
  const [n, setN] = useState('');
  const nav = useNavigate();
  return (
    <div className="container-x py-14"><div className="card mx-auto max-w-md p-8 text-center">
      <h1 className="text-3xl font-bold">Track Your Order</h1><p className="mt-1 text-sm text-cocoa">Enter your order number (e.g. CD12345678123)</p>
      <form onSubmit={(e) => { e.preventDefault(); n.trim() && nav(`/track/${n.trim()}`); }} className="mt-6 space-y-4"><input className="input uppercase" required value={n} onChange={(e) => setN(e.target.value)} placeholder="Order number" /><button className="btn-primary w-full">Track</button></form>
    </div></div>
  );
}
