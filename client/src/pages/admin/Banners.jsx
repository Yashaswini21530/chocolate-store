import { useState } from 'react';
import toast from 'react-hot-toast';
import { adminApi, errMsg } from '../../services/api';
import { useAdminApi, Header, Box, Spin } from './ui';
import ProductImage from '../../components/ProductImage';

const blank = { title: '', subtitle: '', link: '/shop', buttonText: 'Shop Now', position: 'home-top', order: 0, isActive: true };
export default function Banners() {
  const { data, loading, reload } = useAdminApi('/banners/admin/all');
  const [f, setF] = useState(blank);
  const [file, setFile] = useState(null);
  const [editing, setEditing] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData(); ['title', 'subtitle', 'link', 'buttonText', 'position', 'order'].forEach((k) => fd.append(k, f[k] ?? '')); fd.append('isActive', String(f.isActive)); if (file) fd.append('image', file);
    try { editing ? await adminApi.put(`/banners/${editing}`, fd) : await adminApi.post('/banners', fd); toast.success('Banner saved'); setF(blank); setFile(null); setEditing(null); reload(); } catch (er) { toast.error(errMsg(er)); }
  };
  const del = async (b) => { if (!window.confirm('Delete banner?')) return; try { await adminApi.delete(`/banners/${b._id}`); reload(); } catch (er) { toast.error(errMsg(er)); } };
  const toggle = async (b) => { try { await adminApi.put(`/banners/${b._id}`, { isActive: String(!b.isActive) }); reload(); } catch (er) { toast.error(errMsg(er)); } };
  return (
    <div>
      <Header title="Promotional Banners" />
      <div className="grid gap-5 lg:grid-cols-3">
        <Box className="h-fit"><form onSubmit={submit} className="space-y-3 text-sm">
          <h3 className="font-semibold">{editing ? 'Edit banner' : 'Add banner'}</h3>
          <input required className="input" placeholder="Title" value={f.title} onChange={set('title')} />
          <input className="input" placeholder="Subtitle" value={f.subtitle || ''} onChange={set('subtitle')} />
          <input className="input" placeholder="Link (e.g. /shop?collection=valentine)" value={f.link} onChange={set('link')} />
          <input className="input" placeholder="Button text" value={f.buttonText} onChange={set('buttonText')} />
          <select className="input" value={f.position} onChange={set('position')}><option value="home-top">Home – top strip</option><option value="home-middle">Home – middle banner</option></select>
          <input type="number" className="input" placeholder="Order" value={f.order} onChange={set('order')} />
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0])} />
          <div className="flex gap-2"><button className="btn-primary btn-sm">{editing ? 'Update' : 'Add'}</button>{editing && <button type="button" className="btn-outline btn-sm" onClick={() => { setEditing(null); setF(blank); }}>Cancel</button>}</div>
        </form></Box>
        <div className="space-y-3 lg:col-span-2">{loading ? <Spin /> : data.map((b) => (
          <Box key={b._id} className="flex items-center gap-4"><ProductImage src={b.image?.url} alt="" className="h-16 w-24 rounded object-cover" />
            <div className="flex-1 text-sm"><b>{b.title}</b><p className="text-xs text-cocoa">{b.subtitle} · {b.position} · {b.link}</p></div>
            <button onClick={() => toggle(b)} className={`badge ${b.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200'}`}>{b.isActive ? 'Live' : 'Hidden'}</button>
            <button className="text-sm text-caramel" onClick={() => { setEditing(b._id); setF({ ...blank, ...b }); }}>Edit</button><button className="text-sm text-red-600" onClick={() => del(b)}>Delete</button></Box>))}
          {data && !data.length && <p className="text-sm text-cocoa">No banners yet.</p>}</div>
      </div>
    </div>
  );
}
