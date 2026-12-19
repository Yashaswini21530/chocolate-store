import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { api, errMsg } from '../services/api';
import { useAuth } from './AuthContext';

const Ctx = createContext(null);
export const useWishlist = () => useContext(Ctx);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [ids, setIds] = useState([]);
  useEffect(() => {
    if (!user) return setIds([]);
    api.get('/wishlist/ids').then((r) => setIds(r.data.data)).catch(() => {});
  }, [user]);
  const toggle = useCallback(async (productId) => {
    if (!user) return toast.error('Please login to use your wishlist');
    try { const r = await api.post(`/wishlist/${productId}`); setIds(r.data.data.ids); toast.success(r.data.message); }
    catch (e) { toast.error(errMsg(e)); }
  }, [user]);
  return <Ctx.Provider value={{ ids, has: (id) => ids.includes(id), toggle }}>{children}</Ctx.Provider>;
}
