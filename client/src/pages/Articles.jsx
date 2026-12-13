import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'iconsax-reactjs';
import { api } from '../api';
import PostCard from '../components/PostCard';
import { useDocumentTitle } from '../useDocumentTitle';

export default function Articles() {
  const [params, setParams] = useSearchParams();
  const [result, setResult] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const tag = params.get('tag') ?? '';
  const page = Number(params.get('page')) || 1;

  const categoryName = categories.find((c) => c.slug === category)?.name;
  const title = q ? `Search: "${q}"` : tag ? `#${tag}` : categoryName ?? 'All articles';
  useDocumentTitle(title);

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setError('');
    api
      .posts({ q, category, tag, page })
      .then(setResult)
      .catch((err) => setError(err.message));
  }, [q, category, tag, page]);

  const goToPage = (next) => {
    const copy = new URLSearchParams(params);
    copy.set('page', next);
    setParams(copy);
    window.scrollTo(0, 0);
  };

  return (
    <section className="listing">
      <h1 className="page-title">{title}</h1>
      {result && (
        <p className="muted">
          {result.total} article{result.total === 1 ? '' : 's'}
          {(q || tag || category) && <> · <Link to="/articles">clear filters</Link></>}
        </p>
      )}
      {error && <p className="alert">{error}</p>}

      {result?.posts.length === 0 && <p className="empty">No article matches. Try another word.</p>}
      <div className="post-grid post-grid-3">
        {result?.posts.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>

      {result?.pages > 1 && (
        <div className="pagination">
          <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
            <ArrowLeft size={16} /> Newer
          </button>
          <span>Page {page} of {result.pages}</span>
          <button type="button" className="btn btn-outline" disabled={page >= result.pages} onClick={() => goToPage(page + 1)}>
            Older <ArrowRight size={16} />
          </button>
        </div>
      )}
    </section>
  );
}
