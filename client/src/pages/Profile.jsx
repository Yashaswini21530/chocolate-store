import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';
import useSEO from '../hooks/useSEO';

const blank = { label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', isDefault: false };

export default function Profile() {
  useSEO('My Profile | ChocoDelight');
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [p, setP] = useState({ name: user.name, phone: user.phone || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const addrs = useApi('/users/addresses');
  const [a, setA] = useState(blank);
  const [editing, setEditing] = useState(null);

  const saveProfile = async (e) => { e.preventDefault(); try { const r = await api.put('/users/profile', p); setUser({ ...user, ...r.data.data }); toast.success('Profile updated'); } catch (er) { toast.error(errMsg(er)); } };
  const changePw = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return toast.error('Passwords do not match');
    try { await api.put('/auth/change-password', pw); toast.success('Password changed'); setPw({ currentPassword: '', newPassword: '', confirm: '' }); } catch (er) { toast.error(errMsg(er)); }
  };
  const saveAddr = async (e) => {
    e.preventDefault();
    try { editing ? await api.put(`/users/addresses/${editing}`, a) : await api.post('/users/addresses', a); toast.success('Address saved'); setA(blank); setEditing(null); addrs.reload(); }
    catch (er) { toast.error(errMsg(er)); }
  };
  const del = async (id) => { if (!window.confirm('Delete this address?')) return; try { await api.delete(`/users/addresses/${id}`); addrs.reload(); } catch (er) { toast.error(errMsg(er)); } };
  const sa = (k) => (e) => setA({ ...a, [k]: e.target.value });

  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold">My Account</h1>
      <div className="mt-4 flex flex-wrap gap-3 text-sm">
        {[['profile', 'Profile'], ['addresses', 'Addresses'], ['password', 'Change Password']].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 ${tab === k ? 'bg-choco text-cream' : 'bg-white ring-1 ring-black/10'}`}>{l}</button>)}
        <Link to="/orders" className="rounded-full bg-white px-4 py-1.5 ring-1 ring-black/10">My Orders</Link>
        <Link to="/wishlist" className="rounded-full bg-white px-4 py-1.5 ring-1 ring-black/10">Wishlist</Link>
      </div>
      <div className="card mt-6 max-w-2xl p-6">
        {tab === 'profile' && (
          <form onSubmit={saveProfile} className="space-y-4">
            <div><label className="label">Name</label><input required className="input" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></div>
            <div><label className="label">Email</label><input disabled className="input bg-gray-100" value={user.email} /></div>
            <div><label className="label">Phone</label><input className="input" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} /></div>
            <button className="btn-primary">Save Changes</button>
          </form>
        )}
        {tab === 'password' && (
          <form onSubmit={changePw} className="space-y-4">
            <div><label className="label">Current password</label><input type="password" required className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
            <div><label className="label">New password</label><input type="password" minLength={6} required className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
            <div><label className="label">Confirm new password</label><input type="password" required className="input" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></div>
            <button className="btn-primary">Update Password</button>
          </form>
        )}
        {tab === 'addresses' && (
          <div>
            <div className="space-y-3">
              {addrs.data?.map((x) => (
                <div key={x._id} className="flex items-start justify-between rounded-lg border border-cocoa/20 p-3 text-sm">
                  <div><b>{x.label}</b> {x.isDefault && <span className="badge bg-green-100 text-green-800">Default</span>}<p>{x.fullName} · {x.phone}</p><p className="text-cocoa">{x.line1}, {x.line2 && `${x.line2}, `}{x.city}, {x.state} {x.pincode}</p></div>
                  <div className="flex gap-3 text-xs"><button className="text-caramel" onClick={() => { setEditing(x._id); setA({ ...blank, ...x }); }}>Edit</button><button className="text-red-600" onClick={() => del(x._id)}>Delete</button></div>
                </div>
              ))}
              {addrs.data?.length === 0 && <p className="text-sm text-cocoa">No saved addresses yet.</p>}
            </div>
            <form onSubmit={saveAddr} className="mt-6 grid gap-3 border-t pt-5 sm:grid-cols-2">
              <h3 className="text-lg sm:col-span-2">{editing ? 'Edit address' : 'Add new address'}</h3>
              <input required className="input" placeholder="Full name" value={a.fullName} onChange={sa('fullName')} />
              <input required className="input" placeholder="Phone" value={a.phone} onChange={sa('phone')} />
              <input required className="input sm:col-span-2" placeholder="Address line 1" value={a.line1} onChange={sa('line1')} />
              <input className="input sm:col-span-2" placeholder="Address line 2" value={a.line2} onChange={sa('line2')} />
              <input required className="input" placeholder="City" value={a.city} onChange={sa('city')} />
              <input required className="input" placeholder="State" value={a.state} onChange={sa('state')} />
              <input required className="input" placeholder="Pincode" value={a.pincode} onChange={sa('pincode')} />
              <input className="input" placeholder="Label (Home, Office)" value={a.label} onChange={sa('label')} />
              <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={a.isDefault} onChange={(e) => setA({ ...a, isDefault: e.target.checked })} /> Make default</label>
              <div className="flex gap-3 sm:col-span-2"><button className="btn-primary btn-sm">{editing ? 'Update' : 'Save Address'}</button>{editing && <button type="button" className="btn-outline btn-sm" onClick={() => { setEditing(null); setA(blank); }}>Cancel</button>}</div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
