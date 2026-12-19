import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaHeart, FaUser, FaSearch, FaBars, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { COLLECTIONS } from '../utils/format';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { ids } = useWishlist();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState('');
  const search = (e) => { e.preventDefault(); nav(`/shop?search=${encodeURIComponent(q)}`); setOpen(false); };
  const link = ({ isActive }) => `text-sm font-medium transition hover:text-caramel ${isActive ? 'text-caramel' : ''}`;
  return (
    <header className="sticky top-0 z-40 bg-cream/95 shadow-sm backdrop-blur">
      <div className="bg-choco py-1.5 text-center text-xs text-cream">🚚 Free delivery on orders above ₹999 · Use code <b>WELCOME10</b> for 10% off</div>
      <div className="container-x flex items-center justify-between gap-4 py-3">
        <Link to="/" className="font-display text-2xl font-bold text-choco">🍫 Choco<span className="text-caramel">Delight</span></Link>
        <nav className="hidden items-center gap-6 lg:flex">
          <NavLink to="/" end className={link}>Home</NavLink>
          <NavLink to="/shop" className={link}>Shop</NavLink>
          <div className="relative" onMouseEnter={() => setMenu(true)} onMouseLeave={() => setMenu(false)}>
            <button className="text-sm font-medium hover:text-caramel">Gifts ▾</button>
            {menu && (
              <div className="absolute left-0 top-full w-56 rounded-lg bg-white p-2 shadow-xl ring-1 ring-black/5">
                {COLLECTIONS.map((c) => <Link key={c.key} to={`/shop?collection=${c.key}`} onClick={() => setMenu(false)} className="block rounded px-3 py-2 text-sm hover:bg-cream">{c.emoji} {c.label}</Link>)}
              </div>
            )}
          </div>
          <NavLink to="/about" className={link}>About</NavLink>
          <NavLink to="/contact" className={link}>Contact</NavLink>
        </nav>
        <form onSubmit={search} className="hidden flex-1 max-w-xs md:flex">
          <div className="relative w-full"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chocolates…" className="input pr-9" /><button className="absolute right-3 top-2.5 text-cocoa" aria-label="Search"><FaSearch /></button></div>
        </form>
        <div className="flex items-center gap-4 text-lg">
          <Link to="/wishlist" className="relative" aria-label="Wishlist"><FaHeart />{ids.length > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-caramel px-1.5 text-[10px] text-white">{ids.length}</span>}</Link>
          <Link to="/cart" className="relative" aria-label="Cart"><FaShoppingCart />{count > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-caramel px-1.5 text-[10px] text-white">{count}</span>}</Link>
          <div className="relative hidden lg:block" onMouseEnter={() => user && setMenu('u')} onMouseLeave={() => setMenu(false)}>
            {user ? (
              <>
                <button className="flex items-center gap-1 text-sm"><FaUser /> {user.name.split(' ')[0]}</button>
                {menu === 'u' && (
                  <div className="absolute right-0 top-full w-44 rounded-lg bg-white p-2 text-sm shadow-xl ring-1 ring-black/5">
                    <Link to="/profile" className="block rounded px-3 py-2 hover:bg-cream">My Profile</Link>
                    <Link to="/orders" className="block rounded px-3 py-2 hover:bg-cream">My Orders</Link>
                    <Link to="/track-order" className="block rounded px-3 py-2 hover:bg-cream">Track Order</Link>
                    <button onClick={() => { logout(); nav('/'); }} className="block w-full rounded px-3 py-2 text-left hover:bg-cream">Logout</button>
                  </div>
                )}
              </>
            ) : <Link to="/login" className="btn-primary btn-sm">Login</Link>}
          </div>
          <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <FaTimes /> : <FaBars />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-black/5 bg-cream lg:hidden">
            <div className="container-x flex flex-col gap-3 py-4 text-sm" onClick={(e) => e.target.closest('a') && setOpen(false)}>
              <form onSubmit={search}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chocolates…" className="input" /></form>
              <Link to="/">Home</Link><Link to="/shop">Shop</Link>
              {COLLECTIONS.map((c) => <Link key={c.key} to={`/shop?collection=${c.key}`} className="pl-3 text-cocoa">{c.emoji} {c.label}</Link>)}
              <Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/faq">FAQ</Link>
              {user ? (<><Link to="/profile">My Profile</Link><Link to="/orders">My Orders</Link><Link to="/track-order">Track Order</Link><button className="text-left" onClick={() => { logout(); setOpen(false); nav('/'); }}>Logout</button></>) : <Link to="/login" className="btn-primary w-fit">Login / Register</Link>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
