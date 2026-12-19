import { useState } from 'react';
import toast from 'react-hot-toast';
import { adminApi, errMsg } from '../../services/api';
import { useAdminApi, Header, Box, Th, Spin } from './ui';
import ProductImage from '../../components/ProductImage';

export default function Categories() {
  const { data, loading, reload } = useAdminApi('/categories/admin/all');
  const [f, setF] = useState({ name: '', description: '' });
  const [file, setFile] = useState(null);
  const [editing, setEditing] = useState(null);
  const reset = () => { setF({ name: '', description: '' }); setFile(null); setEditing(null); };
  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData(); fd.append('name', f.name); fd.append('description', f.description || ''); if (file) fd.append('image', file);
    try { editing ? await adminApi.put(`/categories/${editing}`, fd) : await adminApi.post('/categories', fd); toast.success('Saved'); reset(); reload(); } catch (er) { toast.error(errMsg(er)); }
  };
  const del = async (c) => { if (!window.confirm(`Delete ${c.name}?`)) return; try { await adminApi.delete(`/categories/${c._id}`); reload(); } catch (er) { toast.error(errMsg(er)); } };
  const toggle = async (c) => { try { await adminApi.put(`/categories/${c._id}`, { isActive: String(!c.isActive) }); reload(); } catch (er) { toast.error(errMsg(er)); } };
  return (
    <div>
      <Header title="Categories" />
      <div className="grid gap-5 lg:grid-cols-3">
        <Box className="h-fit">
          <form onSubmit={submit} className="space-y-3">
            <h3 className="font-semibold">{editing ? 'Edit category' : 'Add category'}</h3>
            <input required className="input" placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <textarea className="input" rows="2" placeholder="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0])} className="text-sm" />
            <div className="flex gap-2"><button className="btn-primary btn-sm">{editing ? 'Update' : 'Add'}</button>{editing && <button type="button" onClick={reset} className="btn-outline btn-sm">Cancel</button>}</div>
          </form>
        </Box>
        <Box className="overflow-x-auto lg:col-span-2">
          {loading ? <Spin /> : <table className="w-full text-sm"><thead><tr><Th>Category</Th><Th>Products</Th><Th>Status</Th><Th>Actions</Th></tr></thead><tbody>
            {data.map((c) => <tr key={c._id} className="border-t"><td className="px-3 py-2"><div className="flex items-center gap-3"><ProductImage src={c.image?.url} alt="" className="h-9 w-9 rounded object-cover" />{c.name}</div></td><td className="px-3">{c.productCount}</td>
              <td className="px-3"><button onClick={() => toggle(c)} className={`badge ${c.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200'}`}>{c.isActive ? 'Active' : 'Hidden'}</button></td>
              <td className="px-3"><button className="mr-3 text-caramel" onClick={() => { setEditing(c._id); setF({ name: c.name, description: c.description || '' }); }}>Edit</button><button className="text-red-600" onClick={() => del(c)}>Delete</button></td></tr>)}
          </tbody></table>}
        </Box>
      </div>
    </div>
  );
}
