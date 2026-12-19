import { Link } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line } from 'recharts';
import { useAdminApi, Header, Box, Spin, Th } from './ui';
import { money, STATUS_COLORS } from '../../utils/format';
import ProductImage from '../../components/ProductImage';

const Stat = ({ label, value, color }) => <Box><p className="text-xs uppercase text-cocoa">{label}</p><p className={`mt-1 text-2xl font-bold ${color || ''}`}>{value}</p></Box>;

export default function Dashboard() {
  const { data: d, loading, error } = useAdminApi('/dashboard');
  if (loading) return <Spin />;
  if (error) return <p className="text-red-600">{error}</p>;
  return (
    <div>
      <Header title="Dashboard" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total Revenue" value={money(d.totalRevenue)} color="text-green-700" />
        <Stat label="Total Orders" value={d.totalOrders} />
        <Stat label="Customers" value={d.totalCustomers} />
        <Stat label="Products" value={d.totalProducts} />
        <Stat label="Pending Orders" value={d.pendingOrders} color="text-yellow-700" />
        <Stat label="Delivered Orders" value={d.deliveredOrders} color="text-green-700" />
        <Stat label="Low Stock Items" value={d.lowStock.length} color="text-red-600" />
        <Stat label="Avg. Order Value" value={money(d.totalOrders ? d.totalRevenue / Math.max(1, d.statusBreakdown.filter((s) => s.status !== 'cancelled').reduce((a, b) => a + b.count, 0)) : 0)} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Box><h3 className="mb-3 font-semibold">Monthly Revenue (last 12 months)</h3>
          {d.monthlyRevenue.length ? <div className="h-64"><ResponsiveContainer><BarChart data={d.monthlyRevenue}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" fontSize={11} /><YAxis fontSize={11} /><Tooltip formatter={(v) => money(v)} /><Bar dataKey="revenue" fill="#6D4C41" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div> : <p className="py-10 text-center text-sm text-cocoa">No paid orders yet.</p>}
        </Box>
        <Box><h3 className="mb-3 font-semibold">Daily Sales (last 30 days)</h3>
          {d.dailySales.length ? <div className="h-64"><ResponsiveContainer><LineChart data={d.dailySales}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" fontSize={11} /><YAxis fontSize={11} /><Tooltip formatter={(v) => money(v)} /><Line type="monotone" dataKey="revenue" stroke="#C49A5A" strokeWidth={2} /></LineChart></ResponsiveContainer></div> : <p className="py-10 text-center text-sm text-cocoa">No sales in the last 30 days.</p>}
        </Box>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Box><h3 className="mb-3 font-semibold">Best-Selling Products</h3>
          {d.bestSelling.length ? d.bestSelling.map((p) => <div key={p._id} className="flex items-center gap-3 border-b py-2 text-sm last:border-0"><ProductImage src={p.image} alt="" className="h-10 w-10 rounded object-cover" /><span className="flex-1">{p.name}</span><b>{p.sold} sold</b></div>) : <p className="text-sm text-cocoa">No sales yet.</p>}
        </Box>
        <Box><h3 className="mb-3 font-semibold">Low-Stock Products</h3>
          {d.lowStock.length ? d.lowStock.map((p) => <div key={p._id} className="flex items-center justify-between border-b py-2 text-sm last:border-0"><Link to={`/admin/products/${p._id}`} className="hover:underline">{p.name}</Link><span className={`badge ${p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>{p.stock} left</span></div>) : <p className="text-sm text-cocoa">All products are well stocked 🎉</p>}
        </Box>
      </div>
      <Box className="mt-6 overflow-x-auto"><h3 className="mb-3 font-semibold">Recent Orders</h3>
        <table className="w-full text-sm"><thead><tr><Th>Order</Th><Th>Customer</Th><Th>Total</Th><Th>Status</Th></tr></thead>
          <tbody>{d.recentOrders.map((o) => <tr key={o._id} className="border-t"><td className="px-3 py-2"><Link className="text-caramel" to={`/admin/orders/${o._id}`}>{o.orderNumber}</Link></td><td className="px-3">{o.user?.name}</td><td className="px-3">{money(o.total)}</td><td className="px-3"><span className={`badge capitalize ${STATUS_COLORS[o.status]}`}>{o.status}</span></td></tr>)}</tbody></table>
      </Box>
    </div>
  );
}
