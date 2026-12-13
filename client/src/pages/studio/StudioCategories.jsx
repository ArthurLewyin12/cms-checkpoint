import { useEffect, useState } from 'react';
import { Edit2, Trash } from 'iconsax-reactjs';
import { api } from '../../api';
import { useDocumentTitle } from '../../useDocumentTitle';

const EMPTY = { name: '', description: '' };

export default function StudioCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  useDocumentTitle('Categories · Studio');

  const load = () => api.categories().then(setCategories).catch((err) => setError(err.message));
  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) await api.studio.updateCategory(editing, form);
      else await api.studio.createCategory(form);
      setForm(EMPTY);
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const edit = (c) => {
    setEditing(c._id);
    setForm({ name: c.name, description: c.description ?? '' });
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete "${c.name}"? Its ${c.postCount} published article(s) will have no category.`)) return;
    try {
      await api.studio.deleteCategory(c._id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="studio-head">
        <div>
          <h1>Categories</h1>
          <p className="muted">The sections of the journal, shown in the menu.</p>
        </div>
      </div>
      {error && <p className="alert">{error}</p>}

      <div className="studio-columns">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Name</th><th>Description</th><th>Published</th><th aria-label="Actions" /></tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c._id}>
                  <td className="cell-title">{c.name}<div className="muted small">/{c.slug}</div></td>
                  <td>{c.description}</td>
                  <td>{c.postCount}</td>
                  <td className="cell-actions">
                    <button type="button" className="icon-btn" onClick={() => edit(c)} aria-label={`Edit ${c.name}`}><Edit2 size={17} /></button>
                    <button type="button" className="icon-btn danger" onClick={() => remove(c)} aria-label={`Delete ${c.name}`}><Trash size={17} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form className="panel" onSubmit={submit}>
          <h2>{editing ? 'Edit category' : 'New category'}</h2>
          <label>
            Name
            <input required maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label>
            Description
            <textarea rows={3} maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <div className="form-row">
            {editing && <button type="button" className="btn btn-outline" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
            <button className="btn">{editing ? 'Save' : 'Add category'}</button>
          </div>
        </form>
      </div>
    </>
  );
}
