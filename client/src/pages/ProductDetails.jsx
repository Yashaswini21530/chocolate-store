import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaHeart, FaRegHeart, FaMinus, FaPlus } from 'react-icons/fa';
import { api, errMsg } from '../services/api';
import useApi from '../hooks/useApi';
import useSEO from '../hooks/useSEO';
import { addRecent, getRecent } from '../hooks/useRecentlyViewed';
import { useCart, toCartItem } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductImage from '../components/ProductImage';
import ProductCard from '../components/ProductCard';
import Rating from '../components/Rating';
import Loader from '../components/Loader';
import { money, dateFmt, unitPrice } from '../utils/format';

export default function ProductDetails() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { data: p, loading, error } = useApi(`/products/${slug}`);
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { user } = useAuth();
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [weight, setWeight] = useState(null);
  const [tab, setTab] = useState('description');
  const related = useApi(p ? `/products/${p._id}/related` : '/products/by-ids', p ? undefined : { ids: '' }, [p?._id]);
  const reviews = useApi(p ? `/reviews/product/${p._id}` : '/products/by-ids', p ? undefined : { ids: '' }, [p?._id]);
  const [recent, setRecent] = useState([]);
  const [rv, setRv] = useState({ rating: 5, title: '', comment: '' });

  useSEO(p?.metaTitle || (p && `${p.name} | ChocoDelight`), p?.metaDescription || p?.description?.slice(0, 150));
  useEffect(() => { setImg(0); setQty(1); setWeight(null); setTab('description'); }, [slug]);
  useEffect(() => {
    if (!p) return;
    const ids = getRecent().filter((id) => id !== p._id);
    addRecent(p._id);
    if (ids.length) api.get('/products/by-ids', { params: { ids: ids.join(',') } }).then((r) => setRecent(r.data.data)).catch(() => {});
    else setRecent([]);
  }, [p?._id]); // eslint-disable-line

  if (loading) return <Loader full />;
  if (error || !p) return <div className="container-x py-20 text-center"><h2 className="text-2xl">Product not found</h2><Link to="/shop" className="btn-primary mt-4">Back to shop</Link></div>;

  const price = unitPrice(p, weight);
  const off = !weight && p.discountPrice > 0 ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0;
  const out = p.stock <= 0;
  const item = () => toCartItem(p, qty, weight || p.weight);
  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to write a review');
    try { await api.post(`/reviews/product/${p._id}`, rv); toast.success('Thanks for your review!'); setRv({ rating: 5, title: '', comment: '' }); reviews.reload(); }
    catch (err) { toast.error(errMsg(err)); }
  };
  const tabs = ['description', 'ingredients', 'nutrition', 'allergens', `reviews (${p.numReviews})`];

  return (
    <div className="container-x py-10">
      <p className="mb-4 text-sm text-cocoa"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <Link to={`/shop?category=${p.category?.slug}`}>{p.category?.name}</Link> / {p.name}</p>
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl bg-white shadow"><ProductImage src={p.images[img]?.url} alt={p.name} className="h-full w-full object-cover" /></div>
          <div className="mt-3 flex gap-3 overflow-x-auto">
            {p.images.map((im, i) => <button key={i} onClick={() => setImg(i)} className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg ring-2 ${i === img ? 'ring-caramel' : 'ring-transparent'}`}><ProductImage src={im.url} alt="" className="h-full w-full object-cover" /></button>)}
          </div>
        </div>
        <div>
          <p className="text-sm uppercase tracking-wide text-cocoa">{p.category?.name}</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{p.name}</h1>
          <div className="mt-2 flex items-center gap-3"><Rating value={p.rating} count={p.numReviews} size={16} /></div>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-semibold">{money(price)}</span>
            {off > 0 && <><span className="text-lg text-cocoa/60 line-through">{money(p.price)}</span><span className="badge bg-caramel text-white">{off}% OFF</span></>}
          </div>
          <p className={`mt-2 text-sm font-medium ${out ? 'text-red-600' : p.stock <= 10 ? 'text-orange-600' : 'text-green-700'}`}>{out ? 'Out of stock' : p.stock <= 10 ? `Hurry! Only ${p.stock} left` : `In stock (${p.stock} available)`}</p>
          <p className="mt-4 text-sm leading-relaxed text-cocoa">{p.description}</p>
          <div className="mt-5">
            <span className="label">Weight</span>
            <div className="flex flex-wrap gap-2">
              {[{ grams: p.weight, price: p.finalPrice }, ...p.weightOptions.filter((w) => w.grams !== p.weight)].map((w) => {
                const sel = (weight || p.weight) === w.grams;
                return <button key={w.grams} onClick={() => setWeight(w.grams)} className={`rounded-full border px-4 py-1.5 text-sm ${sel ? 'border-choco bg-choco text-cream' : 'border-cocoa/30 hover:border-caramel'}`}>{w.grams}g</button>;
              })}
            </div>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <div className="flex items-center rounded-full border border-cocoa/30">
              <button className="p-3" onClick={() => setQty(Math.max(1, qty - 1))}><FaMinus size={10} /></button>
              <span className="w-8 text-center text-sm">{qty}</span>
              <button className="p-3" onClick={() => setQty(Math.min(p.stock, 20, qty + 1))}><FaPlus size={10} /></button>
            </div>
            <button onClick={() => toggle(p._id)} className="rounded-full border border-cocoa/30 p-3 text-red-500">{has(p._id) ? <FaHeart /> : <FaRegHeart />}</button>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button disabled={out} onClick={() => add(item())} className="btn-primary">Add to Cart</button>
            <button disabled={out} onClick={() => { add(item(), true); nav('/checkout'); }} className="btn-gold">Buy Now</button>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <div className="flex gap-6 overflow-x-auto border-b border-cocoa/20">
          {tabs.map((t) => { const k = t.split(' ')[0]; return <button key={t} onClick={() => setTab(k)} className={`whitespace-nowrap pb-3 text-sm font-medium capitalize ${tab === k ? 'border-b-2 border-caramel text-caramel' : 'text-cocoa'}`}>{t}</button>; })}
        </div>
        <div className="card mt-4 p-6 text-sm text-cocoa">
          {tab === 'description' && <p className="leading-relaxed">{p.description}</p>}
          {tab === 'ingredients' && <ul className="list-inside list-disc space-y-1">{p.ingredients.map((i) => <li key={i}>{i}</li>)}</ul>}
          {tab === 'nutrition' && (p.nutrition && Object.values(p.nutrition).some(Boolean) ? (
            <table className="w-full max-w-sm"><caption className="mb-2 text-left font-semibold text-choco">Per 100g</caption><tbody>{Object.entries(p.nutrition).filter(([, v]) => v).map(([k, v]) => <tr key={k} className="border-b"><td className="py-1.5 capitalize">{k}</td><td>{v}</td></tr>)}</tbody></table>
          ) : <p>Nutritional information not available.</p>)}
          {tab === 'allergens' && (p.allergens.length ? <ul className="list-inside list-disc space-y-1">{p.allergens.map((i) => <li key={i}>{i}</li>)}</ul> : <p>No allergen information provided.</p>)}
          {tab === 'reviews' && (
            <div className="grid gap-8 md:grid-cols-2">
              <div className="space-y-4">
                {reviews.data?.length ? reviews.data.map((r) => (
                  <div key={r._id} className="border-b pb-3"><div className="flex items-center justify-between"><b className="text-choco">{r.user?.name}</b><span className="text-xs">{dateFmt(r.createdAt)}</span></div><Rating value={r.rating} />{r.verifiedPurchase && <span className="badge ml-2 bg-green-100 text-green-800">Verified purchase</span>}{r.title && <p className="mt-1 font-medium text-choco">{r.title}</p>}<p>{r.comment}</p></div>
                )) : <p>No reviews yet. Be the first!</p>}
              </div>
              <form onSubmit={submitReview} className="space-y-3">
                <h4 className="font-display text-lg text-choco">Write a review</h4>
                <div><span className="label">Rating</span><select className="input" value={rv.rating} onChange={(e) => setRv({ ...rv, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select></div>
                <input className="input" placeholder="Title" value={rv.title} onChange={(e) => setRv({ ...rv, title: e.target.value })} />
                <textarea className="input" rows="3" placeholder="Share your experience" value={rv.comment} onChange={(e) => setRv({ ...rv, comment: e.target.value })} />
                <button className="btn-primary btn-sm">Submit Review</button>
              </form>
            </div>
          )}
        </div>
      </div>

      {related.data?.length > 0 && p && <div className="mt-14"><h2 className="section-title mb-6">You May Also Like</h2><div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">{related.data.map((r) => <ProductCard key={r._id} product={r} />)}</div></div>}
      {recent.length > 0 && <div className="mt-14"><h2 className="section-title mb-6">Recently Viewed</h2><div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">{recent.slice(0, 4).map((r) => <ProductCard key={r._id} product={r} />)}</div></div>}
    </div>
  );
}
