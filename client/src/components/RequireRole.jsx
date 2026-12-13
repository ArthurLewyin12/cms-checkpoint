import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RequireRole({ role, children }) {
  const { user, loading, can } = useAuth();
  const location = useLocation();

  if (loading) return <p className="muted center-page">Loading…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!can(role)) {
    return (
      <div className="center-page">
        <h1>Not for your account</h1>
        <p className="muted">This page needs the {role} role. Ask an administrator if you think you should have it.</p>
        <Link to="/" className="btn">Back to the journal</Link>
      </div>
    );
  }
  return children;
}
