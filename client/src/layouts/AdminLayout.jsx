import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { MdDashboard, MdInventory2, MdCategory, MdShoppingBag, MdPeople, MdLocalOffer, MdImage, MdAdminPanelSettings, MdEmail, MdLogout, MdMenu } from 'react-icons/md';
import { useAdminAuth } from '../context/AdminAuthContext';

const LINKS = [
  ['/admin', 'Dashboard', MdDashboard, 'dashboard', true],
  ['/admin/products', 'Products', MdInventory2, 'products'],
  ['/admin/categories', 'Categories', MdCategory, 'categories'],
  ['/admin/orders', 'Orders', MdShoppingBag, 'orders'],
  ['/admin/customers', 'Customers', MdPeople, 'customers'],
  ['/admin/coupons', 'Coupons', MdLocalOffer, 'coupons'],
  ['/admin/banners', 'Banners', MdImage, 'banners'],
  ['/admin/newsletter', 'Subscribers', MdEmail, 'newsletter'],
  ['/admin/admins', 'Admins', MdAdminPanelSettings, 'admins'],
];
export default function AdminLayout() {
  const { admin, logout, can } = useAdminAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-gray-100 text-choco">
      <aside className={`fixed inset-y-0 left-0 z-40 w-60 transform bg-choco text-cream transition lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-5 font-display text-xl text-white">🍫 ChocoDelight<div className="text-xs font-sans text-cream/60">Admin Panel</div></div>
        <nav className="space-y-1 px-3" onClick={() => setOpen(false)}>
          {LINKS.filter((l) => can(l[3])).map(([to, label, Icon, , end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive ? 'bg-caramel text-white' : 'hover:bg-white/10'}`}><Icon size={20} /> {label}</NavLink>
          ))}
        </nav>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between bg-white px-4 py-3 shadow-sm">
          <button className="lg:hidden" onClick={() => setOpen(true)}><MdMenu size={24} /></button>
          <Link to="/" target="_blank" className="hidden text-sm text-cocoa underline lg:block">View store ↗</Link>
          <div className="flex items-center gap-4 text-sm">
            <span><b>{admin?.name}</b> <span className="badge bg-caramel/20 text-cocoa">{admin?.role.replace('_', ' ')}</span></span>
            <button onClick={() => { logout(); nav('/admin/login'); }} className="flex items-center gap-1 text-red-600"><MdLogout /> Logout</button>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
