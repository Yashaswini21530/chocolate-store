import { useState } from 'react';
import toast from 'react-hot-toast';
import { adminApi, errMsg } from '../../services/api';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useAdminApi, Header, Box, Th, Spin } from './ui';

const ROLES = [['super_admin', 'Super Admin'], ['product_manager', 'Product Manager'], ['order_manager', 'Order Manager'], ['marketing_manager', 'Marketing Manager']];
const PERMS = ['dashboard', 'products', 'categories', 'orders', 'customers', 'coupons', 'banners', 'newsletter'];
const blank = { name: '', email: '', password: '', role: 'product_manager', permissions: [] };

export default function Admins() {
  const { admin: me } = useAdminAuth();
  const { data, loading, reload } = useAdminApi('/admin/admins');
  const [f, setF] = useState(blank);
  const [editing, setEditing] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const togglePerm = (p) => setF({ ...f, permissions: f.permissions.includes(p) ? f.permissions.filter((x) => x !== p) : [...f.permissions, p] });
  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) { const b = { name: f.name, role: f.role, permissions: f.permissions }; if (f.password) b.password = f.password; await adminApi.put(`/admin/admins/${editing}`, b); }
      else await adminApi.post('/admin/admins', f);
      toast.success('Admin saved'); setF(blank); setEditing(null); reload();
    } catch (er) { toast.error(errMsg(er)); }
  };
  const toggle = async (a) => { try { await adminApi.put(`/admin/admins/${a._id}`, { isActive: !a.isActive }); reload(); } catch (er) { toast.error(errMsg(er)); } };
  const del = async (a) => { if (!window.confirm(`Delete ${a.name}?`)) return; try { await adminApi.delete(`/admin/admins/${a._id}`); reload(); } catch (er) { toast.error(errMsg(er)); } };
  return (
    <div>
      <Header title="Admin Management" />
      <div className="grid gap-5 lg:grid-cols-3">
        <Box className="h-fit"><form onSubmit={submit} className="space-y-3 text-sm">
          <h3 className="font-semibold">{editing ? 'Edit admin' : 'Create admin'}</h3>
          <input required className="input" placeholder="Name" value={f.name} onChange={set('name')} />
          <input required type="email" disabled={!!editing} className="input disabled:bg-gray-100" placeholder="Email" value={f.email} onChange={set('email')} />
          <input type="password" minLength={6} required={!editing} className="input" placeholder={editing ? 'New password (optional)' : 'Password'} value={f.password} onChange={set('password')} />
          <select className="input" value={f.role} onChange={set('role')}>{ROLES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          {f.role !== 'super_admin' && <div><span className="label">Extra permissions (on top of role)</span><div className="grid grid-cols-2 gap-1">{PERMS.map((p) => <label key={p} className="flex items-center gap-1 text-xs capitalize"><input type="checkbox" checked={f.permissions.includes(p)} onChange={() => togglePerm(p)} />{p}</label>)}</div></div>}
          <div className="flex gap-2"><button className="btn-primary btn-sm">{editing ? 'Update' : 'Create'}</button>{editing && <button type="button" className="btn-outline btn-sm" onClick={() => { setEditing(null); setF(blank); }}>Cancel</button>}</div>
        </form></Box>
        <Box className="overflow-x-auto lg:col-span-2">{loading ? <Spin /> : (
          <table className="w-full text-sm"><thead><tr><Th>Name</Th><Th>Role</Th><Th>Access</Th><Th>Status</Th><Th>Actions</Th></tr></thead>
            <tbody>{data.map((a) => <tr key={a._id} className="border-t"><td className="px-3 py-2"><b>{a.name}</b><p className="text-xs text-cocoa">{a.email}</p></td><td className="px-3 capitalize">{a.role.replace('_', ' ')}</td>
              <td className="max-w-[220px] px-3 text-xs capitalize text-cocoa">{a.permissions.includes('*') ? 'Everything' : a.permissions.join(', ')}</td>
              <td className="px-3"><span className={`badge ${a.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200'}`}>{a.isActive ? 'Active' : 'Disabled'}</span></td>
              <td className="px-3">{a._id !== me._id ? (<><button className="mr-3 text-caramel" onClick={() => { setEditing(a._id); setF({ name: a.name, email: a.email, password: '', role: a.role, permissions: a.extraPermissions || [] }); }}>Edit</button><button className="mr-3" onClick={() => toggle(a)}>{a.isActive ? 'Disable' : 'Enable'}</button><button className="text-red-600" onClick={() => del(a)}>Delete</button></>) : <span className="text-xs text-cocoa">You</span>}</td></tr>)}</tbody></table>
        )}</Box>
      </div>
    </div>
  );
}
