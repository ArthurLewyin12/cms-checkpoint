import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye } from 'iconsax-reactjs';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import { COVERS, STATUS_LABELS } from '../../format';
import { renderMarkdown } from '../../markdown';
import { useDocumentTitle } from '../../useDocumentTitle';

const EMPTY = {
  title: '',
  excerpt: '',
  content: '',
  coverImage: '',
  category: '',
  tags: '',
  status: 'draft',
  featured: false,
  allowComments: true,
  seo: { metaTitle: '', metaDescription: '' },
};

export default function PostEditor() {
  const { id } = useParams();
  const { can } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [saved, setSaved] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tab, setTab] = useState('write');
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const editor = can('editor');
  useDocumentTitle(id ? 'Edit article · Studio' : 'New article · Studio');

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) {
      setForm(EMPTY);
      setSaved(null);
      return;
    }
    api.studio
      .post(id)
      .then((post) => {
        setSaved(post);
        setForm({
          ...EMPTY,
          ...post,
          category: post.category ?? '',
          tags: post.tags.join(', '),
          excerpt: post.excerpt ?? '',
          coverImage: post.coverImage ?? '',
          seo: { metaTitle: post.seo?.metaTitle ?? '', metaDescription: post.seo?.metaDescription ?? '' },
        });
      })
      .catch((err) => setMessage({ type: 'error', text: err.message }));
  }, [id]);

  // authors cannot change an article once an editor published it
  const locked = !editor && saved && !['draft', 'review'].includes(saved.status);
  const statuses = editor ? Object.keys(STATUS_LABELS).slice(0, 4) : ['draft', 'review'];

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [field]: value }));
  };
  const setSeo = (field) => (e) => setForm((f) => ({ ...f, seo: { ...f.seo, [field]: e.target.value } }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const data = {
      title: form.title,
      excerpt: form.excerpt,
      content: form.content,
      coverImage: form.coverImage,
      category: form.category || null,
      tags: form.tags,
      status: form.status,
      allowComments: form.allowComments,
      seo: form.seo,
      ...(editor && { featured: form.featured }),
    };
    try {
      const post = id ? await api.studio.updatePost(id, data) : await api.studio.createPost(data);
      setSaved(post);
      setMessage({ type: 'success', text: `Saved as ${STATUS_LABELS[post.status].toLowerCase()}.` });
      if (!id) navigate(`/studio/posts/${post._id}`, { replace: true });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const seoTitle = form.seo.metaTitle || form.title || 'Article title';
  const seoDescription = form.seo.metaDescription || form.excerpt || 'The excerpt is used when there is no meta description.';

  return (
    <form onSubmit={save} className="editor">
      <div className="studio-head">
        <div>
          <Link to="/studio/posts" className="back-link"><ArrowLeft size={16} /> Articles</Link>
          <h1>{id ? 'Edit article' : 'New article'}</h1>
        </div>
        <div className="editor-actions">
          {saved && <StatusBadge status={saved.status} />}
          {saved?.status === 'published' && (
            <Link to={`/articles/${saved.slug}`} className="btn btn-outline" target="_blank"><Eye size={17} /> View</Link>
          )}
          {!locked && <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>}
        </div>
      </div>

      {message && <p className={message.type === 'error' ? 'alert' : 'notice'}>{message.text}</p>}
      {locked && <p className="notice">This article is {saved.status}. Only an editor can change it now.</p>}

      <fieldset disabled={locked} className="editor-grid">
        <div className="editor-main">
          <label>
            Title
            <input required maxLength={140} value={form.title} onChange={set('title')} className="input-title" />
          </label>
          <label>
            Excerpt
            <textarea rows={2} maxLength={300} value={form.excerpt} onChange={set('excerpt')} />
            <span className="hint">Shown on the front page and in search results.</span>
          </label>

          <div className="content-field">
            <div className="tabs">
              <button type="button" className={tab === 'write' ? 'active' : ''} onClick={() => setTab('write')}>Write</button>
              <button type="button" className={tab === 'preview' ? 'active' : ''} onClick={() => setTab('preview')}>Preview</button>
            </div>
            {tab === 'write' ? (
              <>
                <textarea required rows={18} value={form.content} onChange={set('content')} aria-label="Content" className="input-content" />
                <span className="hint">Markdown: ## heading, **bold**, *italic*, - list, 1. list, &gt; quote, [link](https://…)</span>
              </>
            ) : (
              <div className="prose preview" dangerouslySetInnerHTML={{ __html: renderMarkdown(form.content) || '<p>Nothing to preview yet.</p>' }} />
            )}
          </div>
        </div>

        <div className="editor-side">
          <section className="panel">
            <h2>Publishing</h2>
            <label>
              Status
              <select value={form.status} onChange={set('status')}>
                {statuses.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
              {!editor && <span className="hint">Choose "In review" when the article is ready. An editor will publish it.</span>}
            </label>
            <label>
              Category
              <select value={form.category} onChange={set('category')}>
                <option value="">No category</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </label>
            <label>
              Tags
              <input value={form.tags} onChange={set('tags')} placeholder="exams, schedule" />
              <span className="hint">Separated by commas, 10 at most.</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={form.allowComments} onChange={set('allowComments')} /> Allow comments
            </label>
            {editor && (
              <label className="check">
                <input type="checkbox" checked={form.featured} onChange={set('featured')} /> Feature on the front page
              </label>
            )}
          </section>

          <section className="panel">
            <h2>Cover image</h2>
            {form.coverImage && <img src={form.coverImage} alt="" className="cover-preview" />}
            <div className="cover-picker">
              {COVERS.map((src) => (
                <button key={src} type="button" className={form.coverImage === src ? 'selected' : ''} onClick={() => setForm((f) => ({ ...f, coverImage: src }))}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
            <label>
              Or an image URL
              <input value={form.coverImage} onChange={set('coverImage')} placeholder="https://…" />
            </label>
          </section>

          <section className="panel">
            <h2>SEO</h2>
            <label>
              Meta title <span className="counter">{form.seo.metaTitle.length}/70</span>
              <input maxLength={70} value={form.seo.metaTitle} onChange={setSeo('metaTitle')} />
            </label>
            <label>
              Meta description <span className="counter">{form.seo.metaDescription.length}/160</span>
              <textarea rows={3} maxLength={160} value={form.seo.metaDescription} onChange={setSeo('metaDescription')} />
            </label>
            <div className="serp">
              <span className="serp-url">horizon-journal › articles › {saved?.slug ?? 'new-article'}</span>
              <span className="serp-title">{seoTitle}</span>
              <span className="serp-desc">{seoDescription}</span>
            </div>
          </section>
        </div>
      </fieldset>
    </form>
  );
}
