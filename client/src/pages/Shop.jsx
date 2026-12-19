import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaFilter } from 'react-icons/fa';
import useApi from '../hooks/useApi';
import useSEO from '../hooks/useSEO';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import Loader, { Empty } from '../components/Loader';
import { COLLECTIONS } from '../utils/format';

export default function Shop() {
  useSEO('Shop Chocolates Online | ChocoDelight', 'Browse dark, milk and white chocolates, truffles, gift boxes and hampers.');
  const [sp, setSp] = useSearchParams();
  const [show, setShow] = useState(false);
  const get = (k, d = '') => sp.get(k) || d;
  const [price, setPrice] = useState({ min: get('minPrice'), max: get('maxPrice') });
  const [search, setSearch] = useState(get('search'));
  useEffect(() => setSearch(get('search')), [sp.get('search')]); // eslint-disable-line

  const set = (obj) => {
    const n = new URLSearchParams(sp);
    Object.entries(obj).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)));
    if (!('page' in obj)) n.delete('page');
    setSp(n);
  };
  const params = { page: get('page', 1), limit: 9, search: get('search'), category: get('category'), minPrice: get('minPrice'), maxPrice: get('maxPrice'), sort: get('sort', 'newest'), collection: get('collection'), featured: get('featured'), bestseller: get('bestseller'), newArrival: get('newArrival'), onOffer: get('onOffer'), minRating: get('minRating') };
  const { data, loading } = useApi('/products', params);
  const cats = useApi('/categories');
  const activeCol = COLLECTIONS.find((c) => c.key === get('collection'));

  const Filters = (
    <div className="space-y-6">
      <div><h4 className="mb-2 font-sans text-sm font-semibold">Category</h4>
        <div className="space-y-1 text-sm">
          <button onClick={() => set({ category: '' })} className={`block ${!get('category') ? 'font-semibold text-caramel' : ''}`}>All</button>
          {cats.data?.map((c) => <button key={c._id} onClick={() => set({ category: c.slug })} className={`block text-left ${get('category') === c.slug ? 'font-semibold text-caramel' : ''}`}>{c.name} <span className="text-xs text-cocoa/60">({c.productCount})</span></button>)}
        </div>
      </div>
      <div><h4 className="mb-2 font-sans text-sm font-semibold">Occasion</h4>
        <div className="space-y-1 text-sm">{COLLECTIONS.map((c) => <button key={c.key} onClick={() => set({ collection: get('collection') === c.key ? '' : c.key })} className={`block ${get('collection') === c.key ? 'font-semibold text-caramel' : ''}`}>{c.emoji} {c.label}</button>)}</div>
      </div>
      <div><h4 className="mb-2 font-sans text-sm font-semibold">Price (₹)</h4>
        <div className="flex items-center gap-2"><input type="number" min="0" placeholder="Min" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} className="input" /><input type="number" min="0" placeholder="Max" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} className="input" /></div>
        <button onClick={() => set({ minPrice: price.min, maxPrice: price.max })} className="btn-primary btn-sm mt-2 w-full">Apply</button>
      </div>
      <div><h4 className="mb-2 font-sans text-sm font-semibold">Rating</h4>
        <select value={get('minRating')} onChange={(e) => set({ minRating: e.target.value })} className="input"><option value="">Any</option><option value="4">4★ & up</option><option value="3">3★ & up</option></select>
      </div>
      <button onClick={() => { setPrice({ min: '', max: '' }); setSp({}); }} className="text-sm text-red-600 underline">Clear all filters</button>
    </div>
  );

  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold sm:text-4xl">{activeCol ? `${activeCol.emoji} ${activeCol.label}` : 'Our Chocolates'}</h1>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={(e) => { e.preventDefault(); set({ search }); }} className="flex flex-1 gap-2 sm:max-w-sm"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products…" className="input" /><button className="btn-primary btn-sm">Search</button></form>
        <div className="flex items-center gap-3">
          <button className="btn-outline btn-sm lg:hidden" onClick={() => setShow(!show)}><FaFilter /> Filters</button>
          <select value={get('sort', 'newest')} onChange={(e) => set({ sort: e.target.value })} className="input w-auto">
            <option value="newest">Newest</option><option value="popular">Most Popular</option><option value="price_asc">Price: Low to High</option><option value="price_desc">Price: High to Low</option><option value="rating">Top Rated</option><option value="name">Name A–Z</option>
          </select>
        </div>
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside className={`${show ? 'block' : 'hidden'} card h-fit p-5 lg:block`}>{Filters}</aside>
        <div>
          {loading ? <Loader /> : data?.items.length ? (
            <>
              <p className="mb-4 text-sm text-cocoa">{data.total} product{data.total !== 1 && 's'} found</p>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">{data.items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
              <Pagination page={data.page} pages={data.pages} onChange={(n) => set({ page: String(n) })} />
            </>
          ) : <Empty title="No chocolates found" text="Try changing your filters or search term." />}
        </div>
      </div>
    </div>
  );
}
