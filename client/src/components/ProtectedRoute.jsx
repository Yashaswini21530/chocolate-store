import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAdminAuth } from '../context/AdminAuthContext';
import Loader from './Loader';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Loader full />;
  return user ? children : <Navigate to="/login" state={{ from: loc.pathname }} replace />;
}
export function AdminRoute({ children, perm }) {
  const { admin, loading, can } = useAdminAuth();
  if (loading) return <Loader full />;
  if (!admin) return <Navigate to="/admin/login" replace />;
  if (perm && !can(perm)) return <div className="p-10 text-center text-red-600">You do not have permission to view this page.</div>;
  return children;
}
