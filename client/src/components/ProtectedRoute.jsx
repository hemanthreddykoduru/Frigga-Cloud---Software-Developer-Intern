import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ padding: '1rem 0' }}>
      <div className="skeleton skeleton-line" style={{ width: '35%', height: '1.5rem' }} />
      <div className="skeleton skeleton-card" />
    </div>
  );
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
