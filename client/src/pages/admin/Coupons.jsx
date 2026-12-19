import { useState } from 'react';
import toast from 'react-hot-toast';
import { adminApi, errMsg } from '../../services/api';
import { useAdminApi, Header, Box, Th, Spin } from './ui';
import { dateFmt } from '../../utils/format';

const blank = { code: '', description: '', type: 'percentage', value: '', maxDiscount: '', minOrderAmount: '', expiresAt: '', usageLimit: '', perUserLimit: 1 };
export default function Coupons() {
  const { data, loading, reload } = useAdminApi('/coupons');
  const [f, setF] = useState(blank);
  const [editing, setEditing] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try { editing ? await adminApi.put(`/coupons/${editing}`, f) : await adminApi.post('/coupons', f); toast.success('Coupon saved'); setF(blank); setEditing(null); reload(); } catch (er) { toast.error(errMsg(er)); }
  };
  const toggle = async (c) => { try { await adminApi.put(`/coupons/${c._id}`, { isActive: !c.isActive }); reload(); } catch (er) { toast.error(errMsg(er)); } };
  const del = async (c) => { if (!window.confirm(`Delete ${c.code}?`)) return; try { await adminApi.delete(`/coupons/${c._id}`); reload(); } catch (er) { toast.error(errMsg(er)); } };
  const edit = (c) => { setEditing(c._id); setF({ ...blank, ...c, expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : '', maxDiscount: c.maxDiscount || '', usageLimit: c.usageLimit || '', minOrderAmount: c.minOrderAmount || '' }); };
  return (
    <div>
      <Header title="Coupons" />
      <div className="grid gap-5 lg:grid-cols-3">
        <Box className="h-fit"><form onSubmit={submit} className="space-y-3 text-sm">
          <h3 className="font-semibold">{editing ? 'Edit coupon' : 'Create coupon'}</h3>
          <input required className="input uppercase" placeholder="CODE" value={f.code} onChange={set('code')} />
          <input className="input" placeholder="Description" value={f.description || ''} onChange={set('description')} />
          <select className="input" value={f.type} onChange={set('type')}><option value="percentage">Percentage (%)</option><option value="fixed">Fixed amount (₹)</option></select>
          <input required type="number" min="1" className="input" placeholder="Value" value={f.value} onChange={set('value')} />
          {f.type === 'percentage' && <input type="number" min="0" className="input" placeholder="Max discount ₹ (optional)" value={f.maxDiscount} onChange={set('maxDiscount')} />}
          <input type="number" min="0" className="input" placeholder="Minimum order ₹" value={f.minOrderAmount} onChange={set('minOrderAmount')} />
          <div><label className="label">Expiry date</label><input type="date" className="input" value={f.expiresAt} onChange={set('expiresAt')} /></div>
          <input type="number" min="0" className="input" placeholder="Total usage limit (0 = unlimited)" value={f.usageLimit} onChange={set('usageLimit')} />
          <input type="number" min="0" className="input" placeholder="Uses per customer" value={f.perUserLimit} onChange={set('perUserLimit')} />
          <div className="flex gap-2"><button className="btn-primary btn-sm">{editing ? 'Update' : 'Create'}</button>{editing && <button type="button" className="btn-outline btn-sm" onClick={() => { setEditing(null); setF(blank); }}>Cancel</button>}</div>
        </form></Box>
        <Box className="overflow-x-auto lg:col-span-2">{loading ? <Spin /> : (
          <table className="w-full text-sm"><thead><tr><Th>Code</Th><Th>Discount</Th><Th>Min</Th><Th>Expiry</Th><Th>Used</Th><Th>Status</Th><Th>Actions</Th></tr></thead>
            <tbody>{data.map((c) => <tr key={c._id} className="border-t"><td className="px-3 py-2 font-mono font-semibold">{c.code}</td><td className="px-3">{c.type === 'percentage' ? `${c.value}%` : `₹${c.value}`}</td><td className="px-3">₹{c.minOrderAmount}</td>
              <td className="px-3">{c.expiresAt ? dateFmt(c.expiresAt) : '—'}{c.expiresAt && new Date(c.expiresAt) < new Date() && <span className="badge ml-1 bg-red-100 text-red-700">expired</span>}</td><td className="px-3">{c.usedCount}{c.usageLimit ? `/${c.usageLimit}` : ''}</td>
              <td className="px-3"><button onClick={() => toggle(c)} className={`badge ${c.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200'}`}>{c.isActive ? 'Enabled' : 'Disabled'}</button></td>
              <td className="px-3"><button className="mr-3 text-caramel" onClick={() => edit(c)}>Edit</button><button className="text-red-600" onClick={() => del(c)}>Delete</button></td></tr>)}</tbody></table>
        )}</Box>
      </div>
    </div>
  );
}
