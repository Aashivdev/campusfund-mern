import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const redirect = user.role === 'admin' ? '/admin/dashboard' : user.role === 'student' ? '/student/dashboard' : '/contributor/dashboard';
    return <Navigate to={redirect} replace />;
  }
  return <Outlet />;
};

export const GuestRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (user) {
    const redirect = user.role === 'admin' ? '/admin/dashboard' : user.role === 'student' ? '/student/dashboard' : '/contributor/dashboard';
    return <Navigate to={redirect} replace />;
  }
  return <Outlet />;
};
