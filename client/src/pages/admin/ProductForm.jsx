import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminApi, errMsg } from '../../services/api';
import { useAdminApi, Header, Box, Spin } from './ui';
import { COLLECTIONS } from '../../utils/format';

const empty = { name: '', description: '', price: '', discountPrice: '', stock: '', weight: '', category: '', ingredients: '', allergens: '', collections: [], isActive: true, isFeatured: false, isBestSeller: false, isNewArrival: false, metaTitle: '', metaDescription: '', nutrition: { calories: '', fat: '', sugar: '', protein: '', carbs: '' }, weightOptions: [] };

export default function ProductForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id || id === 'new';
  const cats = useAdminApi('/categories/admin/all');
  const [f, setF] = useState(empty);
  const [existing, setExisting] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isNew) return;
    adminApi.get(`/products/admin/${id}`).then((r) => {
      const p = r.data.data;
      setF({ ...empty, ...p, category: p.category?._id || '', ingredients: p.ingredients.join(', '), allergens: p.allergens.join(', '), discountPrice: p.discountPrice || '', nutrition: { ...empty.nutrition, ...(p.nutrition || {}) } });
      setExisting(p.images.map((i) => i.url));
    }).catch((e) => toast.error(errMsg(e))).finally(() => setLoading(false));
  }, [id]); // eslint-disable-line

  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const toggleCol = (k) => setF({ ...f, collections: f.collections.includes(k) ? f.collections.filter((c) => c !== k) : [...f.collections, k] });
  const addFiles = (e) => { const list = [...e.target.files]; if (existing.length + files.length + list.length > 6) return toast.error('Maximum 6 images'); setFiles([...files, ...list]); e.target.value = ''; };

  const submit = async (e) => {
    e.preventDefault();
    if (!existing.length && !files.length) return toast.error('Add at least one product image');
    setBusy(true);
    const fd = new FormData();
    ['name', 'description', 'price', 'discountPrice', 'stock', 'weight', 'category', 'ingredients', 'allergens', 'metaTitle', 'metaDescription'].forEach((k) => fd.append(k, f[k] ?? ''));
    ['isActive', 'isFeatured', 'isBestSeller', 'isNewArrival'].forEach((k) => fd.append(k, String(f[k])));
    fd.append('collections', JSON.stringify(f.collections));
    fd.append('nutrition', JSON.stringify(f.nutrition));
    fd.append('weightOptions', JSON.stringify(f.weightOptions.map((w) => ({ grams: Number(w.grams), price: Number(w.price) }))));
    if (!isNew) fd.append('existingImages', JSON.stringify(existing));
    files.forEach((file) => fd.append('images', file));
    try {
      isNew ? await adminApi.post('/products', fd) : await adminApi.put(`/products/${id}`, fd);
      toast.success(isNew ? 'Product created' : 'Product updated'); nav('/admin/products');
    } catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
  };
  if (loading) return <Spin />;
  const wo = f.weightOptions;
  return (
    <form onSubmit={submit}>
      <Header title={isNew ? 'Add Product' : 'Edit Product'}><button type="button" onClick={() => nav('/admin/products')} className="btn-outline btn-sm">Cancel</button><button disabled={busy} className="btn-primary btn-sm">{busy ? 'Saving…' : 'Save Product'}</button></Header>
      <div className="grid gap-5 lg:grid-cols-3">
        <Box className="space-y-4 lg:col-span-2">
          <div><label className="label">Name *</label><input required className="input" value={f.name} onChange={set('name')} /></div>
          <div><label className="label">Description *</label><textarea required rows="4" className="input" value={f.description} onChange={set('description')} /></div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div><label className="label">Price (₹) *</label><input required type="number" min="0" step="0.01" className="input" value={f.price} onChange={set('price')} /></div>
            <div><label className="label">Discount price</label><input type="number" min="0" step="0.01" className="input" value={f.discountPrice} onChange={set('discountPrice')} /></div>
            <div><label className="label">Stock *</label><input required type="number" min="0" className="input" value={f.stock} onChange={set('stock')} /></div>
            <div><label className="label">Weight (g) *</label><input required type="number" min="1" className="input" value={f.weight} onChange={set('weight')} /></div>
          </div>
          <div><label className="label">Category *</label><select required className="input" value={f.category} onChange={set('category')}><option value="">Select…</option>{cats.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
          <div><label className="label">Ingredients (comma separated)</label><input className="input" value={f.ingredients} onChange={set('ingredients')} /></div>
          <div><label className="label">Allergens (comma separated)</label><input className="input" value={f.allergens} onChange={set('allergens')} /></div>
          <div><label className="label">Nutrition (per 100g)</label><div className="grid grid-cols-2 gap-3 md:grid-cols-5">{Object.keys(f.nutrition).map((k) => <input key={k} className="input" placeholder={k} value={f.nutrition[k] || ''} onChange={(e) => setF({ ...f, nutrition: { ...f.nutrition, [k]: e.target.value } })} />)}</div></div>
          <div><label className="label">Extra weight options (grams & final price)</label>
            {wo.map((w, i) => <div key={i} className="mb-2 flex gap-2"><input type="number" className="input" placeholder="Grams" value={w.grams} onChange={(e) => setF({ ...f, weightOptions: wo.map((x, j) => (j === i ? { ...x, grams: e.target.value } : x)) })} /><input type="number" className="input" placeholder="Price ₹" value={w.price} onChange={(e) => setF({ ...f, weightOptions: wo.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)) })} /><button type="button" className="text-red-600" onClick={() => setF({ ...f, weightOptions: wo.filter((_, j) => j !== i) })}>✕</button></div>)}
            <button type="button" className="btn-outline btn-sm" onClick={() => setF({ ...f, weightOptions: [...wo, { grams: '', price: '' }] })}>+ Add option</button>
          </div>
          <div className="grid gap-4 md:grid-cols-2"><div><label className="label">SEO meta title</label><input className="input" value={f.metaTitle || ''} onChange={set('metaTitle')} /></div><div><label className="label">SEO meta description</label><input className="input" value={f.metaDescription || ''} onChange={set('metaDescription')} /></div></div>
        </Box>
        <div className="space-y-5">
          <Box>
            <label className="label">Images (max 6, JPG/PNG/WEBP, 5MB each)</label>
            <div className="mb-3 grid grid-cols-3 gap-2">
              {existing.map((u) => <div key={u} className="relative"><img src={u} alt="" className="aspect-square rounded object-cover" /><button type="button" onClick={() => setExisting(existing.filter((x) => x !== u))} className="absolute right-1 top-1 rounded-full bg-red-600 px-1.5 text-xs text-white">✕</button></div>)}
              {files.map((file, i) => <div key={i} className="relative"><img src={URL.createObjectURL(file)} alt="" className="aspect-square rounded object-cover ring-2 ring-caramel" /><button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-red-600 px-1.5 text-xs text-white">✕</button></div>)}
            </div>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={addFiles} className="text-sm" />
          </Box>
          <Box className="space-y-2 text-sm">
            <label className="label">Visibility & badges</label>
            {[['isActive', 'Active (visible in store)'], ['isFeatured', 'Featured'], ['isBestSeller', 'Best seller'], ['isNewArrival', 'New arrival']].map(([k, l]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={!!f[k]} onChange={set(k)} /> {l}</label>)}
          </Box>
          <Box className="space-y-2 text-sm"><label className="label">Collections</label>{COLLECTIONS.map((c) => <label key={c.key} className="flex items-center gap-2"><input type="checkbox" checked={f.collections.includes(c.key)} onChange={() => toggleCol(c.key)} /> {c.emoji} {c.label}</label>)}</Box>
        </div>
      </div>
    </form>
  );
}
