import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../useDocumentTitle';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useDocumentTitle('Create an account');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await register(form);
      navigate(location.state?.from ?? (user.role === 'admin' ? '/studio' : '/'), { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <form className="auth-form" onSubmit={submit}>
      <h1>Create an account</h1>
      <p className="muted">New accounts can read and comment. An administrator can then make you an author.</p>
      {error && <p className="alert">{error}</p>}
      <label>
        Full name
        <input required maxLength={60} autoComplete="name" value={form.name} onChange={update('name')} />
      </label>
      <label>
        Email
        <input type="email" required autoComplete="email" value={form.email} onChange={update('email')} />
      </label>
      <label>
        Password
        <input type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={update('password')} />
        <span className="hint">At least 8 characters</span>
      </label>
      <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Create my account'}</button>
      <p className="muted">Already registered? <Link to="/login" state={location.state}>Log in</Link></p>
    </form>
  );
}
