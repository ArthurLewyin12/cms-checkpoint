import { Link, NavLink, Outlet } from 'react-router-dom';
import { Element3, DocumentText, Category, Message, People, ExportSquare, LogoutCurve } from 'iconsax-reactjs';
import { useAuth } from '../../context/AuthContext';

export default function StudioLayout() {
  const { user, can, logout } = useAuth();

  return (
    <div className="studio">
      <aside className="studio-nav">
        <Link to="/studio" className="studio-brand">EduCMS <span>Studio</span></Link>
        <nav>
          <NavLink to="/studio" end><Element3 size={18} /> Dashboard</NavLink>
          <NavLink to="/studio/posts"><DocumentText size={18} /> Articles</NavLink>
          {can('editor') && <NavLink to="/studio/categories"><Category size={18} /> Categories</NavLink>}
          {can('editor') && <NavLink to="/studio/comments"><Message size={18} /> Comments</NavLink>}
          {can('admin') && <NavLink to="/studio/users"><People size={18} /> Users</NavLink>}
        </nav>
        <div className="studio-user">
          <strong>{user.name}</strong>
          <span className="role">{user.role}</span>
          <Link to="/"><ExportSquare size={16} /> View the journal</Link>
          <button type="button" onClick={logout}><LogoutCurve size={16} /> Log out</button>
        </div>
      </aside>
      <main className="studio-main">
        <Outlet />
      </main>
    </div>
  );
}
