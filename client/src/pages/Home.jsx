import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import PostCard from '../components/PostCard';
import { useDocumentTitle } from '../useDocumentTitle';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [error, setError] = useState('');
  useDocumentTitle('');

  useEffect(() => {
    Promise.all([api.posts({ featured: 'true', limit: 3 }), api.posts({ limit: 7 }), api.categories(), api.tags()])
      .then(([f, l, c, t]) => {
        setFeatured(f.posts);
        setLatest(l.posts);
        setCategories(c);
        setTags(t);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="alert">{error}</p>;

  const [lead, ...side] = featured;
  const featuredIds = new Set(featured.map((p) => p._id));
  const others = latest.filter((p) => !featuredIds.has(p._id)).slice(0, 6);

  return (
    <>
      {lead && (
        <section className="front">
          <PostCard post={lead} large />
          <div className="front-side">
            {side.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        </section>
      )}

      <div className="home-columns">
        <section>
          <h2 className="section-title">Latest articles</h2>
          <div className="post-grid">
            {others.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
          <Link to="/articles" className="btn btn-outline">See all articles</Link>
        </section>

        <aside className="sidebar">
          <h2 className="section-title">Sections</h2>
          <ul className="category-list">
            {categories.map((c) => (
              <li key={c._id}>
                <Link to={`/articles?category=${c.slug}`}>{c.name}</Link>
                <span>{c.postCount}</span>
              </li>
            ))}
          </ul>

          <h2 className="section-title">Topics</h2>
          <div className="tag-cloud">
            {tags.map((t) => (
              <Link key={t.name} to={`/articles?tag=${encodeURIComponent(t.name)}`}>#{t.name}</Link>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
