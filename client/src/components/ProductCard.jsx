import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShoppingCart, FaEye } from 'react-icons/fa';
import { motion } from 'framer-motion';
import ProductImage from './ProductImage';
import Rating from './Rating';
import { useCart, toCartItem } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { money } from '../utils/format';

export default function ProductCard({ product: p }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const off = p.discountPrice > 0 ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0;
  const out = p.stock <= 0;
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.35 }} className="card group flex flex-col overflow-hidden transition hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-cream">
        <Link to={`/product/${p.slug}`}><ProductImage src={p.images?.[0]?.url} alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></Link>
        {off > 0 && <span className="badge absolute left-3 top-3 bg-caramel text-white">{off}% OFF</span>}
        {out && <span className="badge absolute left-3 bottom-3 bg-red-600 text-white">Out of stock</span>}
        <button onClick={() => toggle(p._id)} aria-label="Wishlist" className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-red-500 shadow hover:scale-110 transition">
          {has(p._id) ? <FaHeart /> : <FaRegHeart />}
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs uppercase tracking-wide text-cocoa">{p.category?.name}</p>
        <Link to={`/product/${p.slug}`} className="mt-1 line-clamp-1 font-display text-lg font-semibold hover:text-cocoa">{p.name}</Link>
        <p className="mt-1 line-clamp-2 text-xs text-cocoa/80">{p.description}</p>
        <div className="mt-2 flex items-center justify-between"><Rating value={p.rating} count={p.numReviews} /><span className="text-xs text-cocoa">{p.weight}g</span></div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-semibold">{money(p.finalPrice)}</span>
          {off > 0 && <span className="text-sm text-cocoa/60 line-through">{money(p.price)}</span>}
        </div>
        <p className={`text-xs ${out ? 'text-red-600' : p.stock <= 10 ? 'text-orange-600' : 'text-green-700'}`}>{out ? 'Out of stock' : p.stock <= 10 ? `Only ${p.stock} left` : `In stock (${p.stock} available)`}</p>
        <div className="mt-3 flex gap-2">
          <button disabled={out} onClick={() => add(toCartItem(p, 1))} className="btn-primary btn-sm flex-1"><FaShoppingCart /> Add to Cart</button>
          <Link to={`/product/${p.slug}`} className="btn-outline btn-sm" title="View details"><FaEye /></Link>
        </div>
      </div>
    </motion.div>
  );
}
