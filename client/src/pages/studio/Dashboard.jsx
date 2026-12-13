import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Add } from 'iconsax-reactjs';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../format';
import { useDocumentTitle } from '../../useDocumentTitle';

export default function Dashboard() {
  const { user, can } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useDocumentTitle('Studio');

  useEffect(() => {
    api.studio.stats().then(setStats).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="alert">{error}</p>;
  if (!stats) return <p className="muted">Loading…</p>;

  const maxViews = Math.max(1, ...stats.topPosts.map((p) => p.views));
  const total = Object.values(stats.posts).reduce((a, b) => a + b, 0);

  return (
    <>
      <div className="studio-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">{can('editor') ? 'The whole journal at a glance.' : 'Your articles at a glance.'}</p>
        </div>
        <Link to="/studio/posts/new" className="btn"><Add size={18} /> New article</Link>
      </div>

      <div className="stat-row">
        <Stat label="Published" value={stats.posts.published} />
        <Stat label="In review" value={stats.posts.review} link={can('editor') ? '/studio/posts?status=review' : null} />
        <Stat label="Drafts" value={stats.posts.draft} />
        <Stat label="Total views" value={stats.views.toLocaleString('en-GB')} />
        {stats.pendingComments !== null && <Stat label="Comments to check" value={stats.pendingComments} link="/studio/comments" />}
        {stats.users !== null && <Stat label="Users" value={stats.users} link="/studio/users" />}
      </div>

      <div className="studio-columns">
        <section className="panel">
          <h2>Most read articles</h2>
          {stats.topPosts.length === 0 && <p className="muted">Nothing published yet.</p>}
          <ul className="bar-list">
            {stats.topPosts.map((p) => (
              <li key={p._id}>
                <div className="bar-label">
                  <Link to={`/articles/${p.slug}`}>{p.title}</Link>
                  <span>{p.views}</span>
                </div>
                <div className="bar"><span style={{ width: `${(p.views / maxViews) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
          <p className="muted small">{total} article{total === 1 ? '' : 's'} in total, {stats.posts.archived} archived.</p>
        </section>

        <section className="panel">
          <h2>Recent activity</h2>
          {stats.activity.length === 0 && <p className="muted">No activity yet. Write your first article, {user.name.split(' ')[0]}!</p>}
          <ul className="activity">
            {stats.activity.map((a) => (
              <li key={a._id}>
                <span className="activity-time">{formatDateTime(a.createdAt)}</span>
                <span><strong>{a.user?.name ?? 'Someone'}</strong> {a.description}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function Stat({ label, value, link }) {
  const content = (
    <>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </>
  );
  return link ? <Link to={link} className="stat">{content}</Link> : <div className="stat">{content}</div>;
}
