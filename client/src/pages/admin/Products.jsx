import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminApi, errMsg } from '../../services/api';
import { useAdminApi, Header, Box, Th, Spin, Pager } from './ui';
import ProductImage from '../../components/ProductImage';
import { money } from '../../utils/format';

export default function Products() {
  const [q, setQ] = useState({ search: '', category: '', page: 1, lowStock: '' });
  const [text, setText] = useState('');
  const { data, loading, reload } = useAdminApi('/products/admin/all', { ...q, limit: 12 });
  const cats = useAdminApi('/categories/admin/all');
  const [stockEdit, setStockEdit] = useState({});

  const toggle = async (p) => { try { await adminApi.put(`/products/${p._id}`, { isActive: String(!p.isActive) }); toast.success(p.isActive ? 'Product disabled' : 'Product enabled'); reload(); } catch (e) { toast.error(errMsg(e)); } };
  const del = async (p) => { if (!window.confirm(`Delete "${p.name}"?`)) return; try { await adminApi.delete(`/products/${p._id}`); toast.success('Deleted'); reload(); } catch (e) { toast.error(errMsg(e)); } };
  const saveStock = async (p) => { try { await adminApi.patch(`/products/${p._id}/stock`, { stock: stockEdit[p._id] }); toast.success('Stock updated'); setStockEdit((s) => { const n = { ...s }; delete n[p._id]; return n; }); reload(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <div>
      <Header title="Products"><Link to="/admin/products/new" className="btn-primary btn-sm">+ Add Product</Link></Header>
      <Box>
        <div className="mb-4 flex flex-wrap gap-3">
          <form onSubmit={(e) => { e.preventDefault(); setQ({ ...q, search: text, page: 1 }); }} className="flex gap-2"><input className="input" placeholder="Search…" value={text} onChange={(e) => setText(e.target.value)} /><button className="btn-primary btn-sm">Search</button></form>
          <select className="input w-auto" value={q.category} onChange={(e) => setQ({ ...q, category: e.target.value, page: 1 })}><option value="">All categories</option>{cats.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!q.lowStock} onChange={(e) => setQ({ ...q, lowStock: e.target.checked ? 'true' : '', page: 1 })} /> Low stock only</label>
        </div>
        {loading ? <Spin /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm"><thead><tr><Th>Product</Th><Th>Category</Th><Th>Price</Th><Th>Stock</Th><Th>Active</Th><Th>Actions</Th></tr></thead>
              <tbody>{data.items.map((p) => (
                <tr key={p._id} className="border-t">
                  <td className="px-3 py-2"><div className="flex items-center gap-3"><ProductImage src={p.images[0]?.url} alt="" className="h-10 w-10 rounded object-cover" /><span className="max-w-[200px] truncate font-medium">{p.name}</span></div></td>
                  <td className="px-3">{p.category?.name}</td>
                  <td className="px-3">{money(p.finalPrice)}{p.discountPrice > 0 && <span className="ml-1 text-xs text-cocoa line-through">{money(p.price)}</span>}</td>
                  <td className="px-3">
                    <div className="flex items-center gap-1">
                      <input type="number" min="0" className="input w-20 py-1" value={stockEdit[p._id] ?? p.stock} onChange={(e) => setStockEdit({ ...stockEdit, [p._id]: e.target.value })} />
                      {stockEdit[p._id] !== undefined && <button onClick={() => saveStock(p)} className="btn-gold btn-sm">Save</button>}
                    </div>
                  </td>
                  <td className="px-3"><button onClick={() => toggle(p)} className={`badge ${p.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>{p.isActive ? 'Active' : 'Disabled'}</button></td>
                  <td className="px-3"><Link to={`/admin/products/${p._id}`} className="mr-3 text-caramel">Edit</Link><button onClick={() => del(p)} className="text-red-600">Delete</button></td>
                </tr>))}</tbody></table>
            {!data.items.length && <p className="py-8 text-center text-sm text-cocoa">No products found.</p>}
          </div>
        )}
        {data && <Pager page={data.page} pages={data.pages} onChange={(page) => setQ({ ...q, page })} />}
      </Box>
    </div>
  );
}
