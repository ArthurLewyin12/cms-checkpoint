import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TickCircle, Danger, Trash } from 'iconsax-reactjs';
import { api } from '../../api';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime } from '../../format';
import { useDocumentTitle } from '../../useDocumentTitle';

const FILTERS = ['pending', 'approved', 'spam', ''];

export default function StudioComments() {
  const [status, setStatus] = useState('pending');
  const [comments, setComments] = useState(null);
  const [error, setError] = useState('');
  useDocumentTitle('Comments · Studio');

  useEffect(() => {
    api.studio.comments({ status }).then(setComments).catch((err) => setError(err.message));
  }, [status]);

  const moderate = async (comment, next) => {
    try {
      const updated = await api.studio.setCommentStatus(comment._id, next);
      setComments((list) => (status ? list.filter((c) => c._id !== comment._id) : list.map((c) => (c._id === comment._id ? updated : c))));
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (comment) => {
    if (!window.confirm('Delete this comment for good?')) return;
    try {
      await api.studio.deleteComment(comment._id);
      setComments((list) => list.filter((c) => c._id !== comment._id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="studio-head">
        <div>
          <h1>Comments</h1>
          <p className="muted">Readers' comments wait here until an editor approves them.</p>
        </div>
      </div>
      <div className="toolbar">
        <div className="tabs">
          {FILTERS.map((f) => (
            <button key={f || 'all'} type="button" className={status === f ? 'active' : ''} onClick={() => setStatus(f)}>
              {f ? f[0].toUpperCase() + f.slice(1) : 'All'}
            </button>
          ))}
        </div>
      </div>
      {error && <p className="alert">{error}</p>}
      {comments?.length === 0 && <p className="empty">No comment here.</p>}

      <ul className="moderation">
        {comments?.map((c) => (
          <li key={c._id} className="panel">
            <div className="comment-meta">
              <strong>{c.user?.name ?? 'Deleted user'}</strong>
              <span>{c.user?.email}</span>
              <span>{formatDateTime(c.createdAt)}</span>
              <StatusBadge status={c.status} />
            </div>
            <p>{c.content}</p>
            <div className="form-row">
              <span className="muted small">
                on {c.post ? <Link to={`/articles/${c.post.slug}`}>{c.post.title}</Link> : 'a deleted article'}
              </span>
              <div className="cell-actions">
                {c.status !== 'approved' && <button type="button" className="btn btn-small" onClick={() => moderate(c, 'approved')}><TickCircle size={16} /> Approve</button>}
                {c.status !== 'spam' && <button type="button" className="btn btn-small btn-outline" onClick={() => moderate(c, 'spam')}><Danger size={16} /> Spam</button>}
                <button type="button" className="icon-btn danger" onClick={() => remove(c)} aria-label="Delete comment"><Trash size={17} /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
