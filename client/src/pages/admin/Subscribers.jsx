import toast from 'react-hot-toast';
import { adminApi, errMsg } from '../../services/api';
import { useAdminApi, Header, Box, Th, Spin } from './ui';
import { dateFmt } from '../../utils/format';

export default function Subscribers() {
  const { data, loading, reload } = useAdminApi('/newsletter');
  const del = async (s) => { try { await adminApi.delete(`/newsletter/${s._id}`); reload(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div><Header title={`Newsletter Subscribers${data ? ` (${data.length})` : ''}`} />
      <Box className="overflow-x-auto">{loading ? <Spin /> : <table className="w-full text-sm"><thead><tr><Th>Email</Th><Th>Subscribed</Th><Th>Status</Th><Th></Th></tr></thead>
        <tbody>{data.map((s) => <tr key={s._id} className="border-t"><td className="px-3 py-2">{s.email}</td><td className="px-3">{dateFmt(s.createdAt)}</td><td className="px-3">{s.isActive ? 'Active' : 'Unsubscribed'}</td><td className="px-3"><button className="text-red-600" onClick={() => del(s)}>Remove</button></td></tr>)}</tbody></table>}
        {data && !data.length && <p className="py-6 text-center text-sm text-cocoa">No subscribers yet.</p>}</Box></div>
  );
}
