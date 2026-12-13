import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { SearchNormal1, Element3, LogoutCurve } from 'iconsax-reactjs';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function Header() {
  const { user, can, logout } = useAuth();
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.categories().then(setCategories).catch(() => setCategories([]));
  }, []);

  const search = (e) => {
    e.preventDefault();
    navigate(`/articles?q=${encodeURIComponent(query.trim())}`);
  };

  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <header className="masthead">
      <div className="container topbar">
        <span className="topbar-date">{today}</span>
        <div className="topbar-account">
          {user ? (
            <>
              <span>Hello, {user.name.split(' ')[0]}</span>
              {can('author') && (
                <Link to="/studio" className="topbar-link">
                  <Element3 size={16} /> Studio
                </Link>
              )}
              <button type="button" className="topbar-link" onClick={logout}>
                <LogoutCurve size={16} /> Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="topbar-link">Log in</Link>
              <Link to="/register" className="topbar-link">Create an account</Link>
            </>
          )}
        </div>
      </div>

      <div className="container brand-row">
        <Link to="/" className="brand">
          <span className="brand-name">The Horizon Journal</span>
          <span className="brand-tagline">News and stories from Lycée Horizon, Abidjan</span>
        </Link>
        <form className="search" onSubmit={search} role="search">
          <SearchNormal1 size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles" aria-label="Search articles" />
        </form>
      </div>

      <nav className="container section-nav" aria-label="Sections">
        <NavLink to="/" end>Front page</NavLink>
        {categories.map((c) => (
          <NavLink key={c._id} to={`/articles?category=${c.slug}`}>{c.name}</NavLink>
        ))}
      </nav>
    </header>
  );
}
