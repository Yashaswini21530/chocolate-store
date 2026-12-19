import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { unitPrice } from '../utils/format';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
const keyOf = (i) => `${i.productId}-${i.weight || 0}`;
const load = () => { try { return JSON.parse(localStorage.getItem('cd_cart')) || []; } catch { return []; } };

export const toCartItem = (p, quantity = 1, weight) => ({
  productId: p._id, name: p.name, slug: p.slug, image: p.images?.[0]?.url || '', weight: weight || p.weight,
  price: unitPrice(p, weight), quantity, stock: p.stock,
});

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState(load);
  const [coupon, setCoupon] = useState(() => localStorage.getItem('cd_coupon') || '');
  const synced = useRef(false);

  useEffect(() => { localStorage.setItem('cd_cart', JSON.stringify(items)); }, [items]);
  useEffect(() => { coupon ? localStorage.setItem('cd_coupon', coupon) : localStorage.removeItem('cd_coupon'); }, [coupon]);

  // On login: merge server cart with local cart
  useEffect(() => {
    synced.current = false;
    if (!user) return;
    api.get('/cart').then((r) => {
      const server = r.data.data.map((i) => toCartItem(i.product, i.quantity, i.weight));
      setItems((local) => {
        const map = new Map(server.map((i) => [keyOf(i), i]));
        local.forEach((l) => { const k = keyOf(l); map.has(k) ? (map.get(k).quantity = Math.min(20, map.get(k).quantity + l.quantity)) : map.set(k, l); });
        return [...map.values()];
      });
    }).catch(() => {}).finally(() => { synced.current = true; });
  }, [user]);

  // Push changes to server (debounced)
  useEffect(() => {
    if (!user || !synced.current) return;
    const t = setTimeout(() => api.put('/cart', { items: items.map((i) => ({ product: i.productId, quantity: i.quantity, weight: i.weight })) }).catch(() => {}), 600);
    return () => clearTimeout(t);
  }, [items, user]);

  const add = useCallback((item, silent) => {
    setItems((prev) => {
      const k = keyOf(item); const ex = prev.find((i) => keyOf(i) === k);
      if (ex) return prev.map((i) => (keyOf(i) === k ? { ...i, quantity: Math.min(20, i.stock || 20, i.quantity + item.quantity) } : i));
      return [...prev, item];
    });
    if (!silent) toast.success('Added to cart 🍫');
  }, []);
  const remove = useCallback((k) => setItems((p) => p.filter((i) => keyOf(i) !== k)), []);
  const setQty = useCallback((k, q) => setItems((p) => p.map((i) => (keyOf(i) === k ? { ...i, quantity: Math.max(1, Math.min(20, i.stock || 20, q)) } : i))), []);
  const clear = useCallback(() => { setItems([]); setCoupon(''); if (localStorage.getItem('cd_token')) api.delete('/cart').catch(() => {}); }, []);
  const count = items.reduce((s, i) => s + i.quantity, 0);
  return <Ctx.Provider value={{ items, add, remove, setQty, clear, count, coupon, setCoupon, keyOf }}>{children}</Ctx.Provider>;
}
