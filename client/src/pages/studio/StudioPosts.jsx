import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Add, Edit2, Trash, SearchNormal1 } from 'iconsax-reactjs';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../format';
import { useDocumentTitle } from '../../useDocumentTitle';

const FILTERS = ['', 'draft', 'review', 'published', 'archived'];

export default function StudioPosts() {
  const { can } = useAuth();
  const [params, setParams] = useSearchParams();
  const [posts, setPosts] = useState(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const status = params.get('status') ?? '';
  useDocumentTitle('Articles · Studio');

  useEffect(() => {
    const timer = setTimeout(() => {
      api.studio.posts({ status, q: query.trim() }).then(setPosts).catch((err) => setError(err.message));
    }, 200);
    return () => clearTimeout(timer);
  }, [status, query]);

  const remove = async (post) => {
    if (!window.confirm(`Delete "${post.title}" and its comments? This cannot be undone.`)) return;
    try {
      await api.studio.deletePost(post._id);
      setPosts((list) => list.filter((p) => p._id !== post._id));
    } catch (err) {
      setError(err.message);
    }
  };

  const canDelete = (post) => can('editor') || post.status === 'draft';

  return (
    <>
      <div className="studio-head">
        <div>
          <h1>Articles</h1>
          <p className="muted">{can('editor') ? 'Every article of the journal.' : 'The articles you wrote.'}</p>
        </div>
        <Link to="/studio/posts/new" className="btn"><Add size={18} /> New article</Link>
      </div>

      <div className="toolbar">
        <div className="tabs">
          {FILTERS.map((f) => (
            <button key={f || 'all'} type="button" className={status === f ? 'active' : ''} onClick={() => setParams(f ? { status: f } : {})}>
              {f ? f[0].toUpperCase() + f.slice(1) : 'All'}
            </button>
          ))}
        </div>
        <label className="search small-search">
          <SearchNormal1 size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title" aria-label="Search by title" />
        </label>
      </div>

      {error && <p className="alert">{error}</p>}
      {posts?.length === 0 && <p className="empty">No article here yet.</p>}

      {posts?.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Category</th>
                <th>Status</th>
                <th>Updated</th>
                <th>Views</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p._id}>
                  <td className="cell-title">
                    <Link to={`/studio/posts/${p._id}`}>{p.title}</Link>
                    {p.featured && <span className="muted small"> · featured</span>}
                  </td>
                  <td>{p.author?.name}</td>
                  <td>{p.category?.name ?? '—'}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td className="nowrap">{formatDate(p.updatedAt)}</td>
                  <td>{p.views}</td>
                  <td className="cell-actions">
                    <Link to={`/studio/posts/${p._id}`} className="icon-btn" aria-label={`Edit ${p.title}`}><Edit2 size={17} /></Link>
                    {canDelete(p) && (
                      <button type="button" className="icon-btn danger" onClick={() => remove(p)} aria-label={`Delete ${p.title}`}>
                        <Trash size={17} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
