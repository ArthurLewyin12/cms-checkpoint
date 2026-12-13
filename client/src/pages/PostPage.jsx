import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, Eye, Message } from 'iconsax-reactjs';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatDateTime } from '../format';
import { renderMarkdown } from '../markdown';
import { useDocumentTitle } from '../useDocumentTitle';
import NotFound from './NotFound';

export default function PostPage() {
  const { slug } = useParams();
  const { user, can } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [status, setStatus] = useState('loading');
  const [text, setText] = useState('');
  const [notice, setNotice] = useState('');
  const [sending, setSending] = useState(false);

  useDocumentTitle(post?.seo?.metaTitle || post?.title, post?.seo?.metaDescription || post?.excerpt);

  useEffect(() => {
    setStatus('loading');
    Promise.all([api.post(slug), api.comments(slug)])
      .then(([p, c]) => {
        setPost(p);
        setComments(c);
        setStatus('ready');
      })
      .catch((err) => setStatus(err.status === 404 ? 'missing' : 'error'));
  }, [slug]);

  const sendComment = async (e) => {
    e.preventDefault();
    setSending(true);
    setNotice('');
    try {
      const comment = await api.addComment(slug, text);
      setText('');
      if (comment.status === 'approved') setComments((list) => [...list, comment]);
      else setNotice('Thanks! Your comment will appear once an editor approves it.');
    } catch (err) {
      setNotice(err.message);
    } finally {
      setSending(false);
    }
  };

  if (status === 'loading') return <p className="muted">Loading…</p>;
  if (status === 'missing') return <NotFound />;
  if (status === 'error') return <p className="alert">The article could not be loaded.</p>;

  return (
    <article className="article">
      <header className="article-header">
        {post.category && (
          <Link to={`/articles?category=${post.category.slug}`} className="kicker">{post.category.name}</Link>
        )}
        <h1>{post.title}</h1>
        {post.excerpt && <p className="article-lead">{post.excerpt}</p>}
        <div className="byline">
          <span>By <strong>{post.author?.name ?? 'Unknown author'}</strong></span>
          <span>{formatDate(post.publishedAt)}</span>
          <span className="byline-icon"><Clock size={14} /> {post.readingTime} min read</span>
          <span className="byline-icon"><Eye size={14} /> {post.views} views</span>
        </div>
      </header>

      {post.coverImage && <img className="article-cover" src={post.coverImage} alt="" />}

      <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }} />

      {post.tags.length > 0 && (
        <div className="tag-cloud article-tags">
          {post.tags.map((t) => (
            <Link key={t} to={`/articles?tag=${encodeURIComponent(t)}`}>#{t}</Link>
          ))}
        </div>
      )}

      {post.author?.bio && (
        <div className="author-box">
          <strong>{post.author.name}</strong>
          <p>{post.author.bio}</p>
        </div>
      )}

      <section className="comments">
        <h2><Message size={20} /> {comments.length} comment{comments.length === 1 ? '' : 's'}</h2>
        {comments.map((c) => (
          <div key={c._id} className="comment">
            <div className="comment-meta">
              <strong>{c.user?.name ?? 'Deleted user'}</strong>
              <span>{formatDateTime(c.createdAt)}</span>
            </div>
            <p>{c.content}</p>
          </div>
        ))}

        {!post.allowComments ? (
          <p className="muted">Comments are closed for this article.</p>
        ) : user ? (
          <form onSubmit={sendComment} className="comment-form">
            <label htmlFor="comment">Leave a comment</label>
            <textarea id="comment" rows={4} maxLength={1000} required value={text} onChange={(e) => setText(e.target.value)} />
            <div className="form-row">
              <span className="muted small">
                {can('editor') ? 'Your comment is published at once.' : 'Comments are checked by an editor before they appear.'}
              </span>
              <button className="btn" disabled={sending}>{sending ? 'Sending…' : 'Post comment'}</button>
            </div>
            {notice && <p className="notice">{notice}</p>}
          </form>
        ) : (
          <p className="muted">
            <Link to="/login" state={{ from: `/articles/${slug}` }}>Log in</Link> to leave a comment.
          </p>
        )}
      </section>
    </article>
  );
}
