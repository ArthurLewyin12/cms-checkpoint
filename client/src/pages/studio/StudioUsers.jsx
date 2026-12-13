import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { ROLES, formatDate } from '../../format';
import { useDocumentTitle } from '../../useDocumentTitle';

const ROLE_HELP = {
  subscriber: 'reads and comments',
  author: 'writes articles, sends them for review',
  editor: 'publishes, moderates, manages categories',
  admin: 'everything, including users',
};

export default function StudioUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  useDocumentTitle('Users · Studio');

  useEffect(() => {
    api.studio.users().then(setUsers).catch((err) => setError(err.message));
  }, []);

  const update = async (user, data) => {
    setError('');
    try {
      const updated = await api.studio.updateUser(user.id, data);
      setUsers((list) => list.map((u) => (u.id === user.id ? { ...u, ...updated } : u)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="studio-head">
        <div>
          <h1>Users</h1>
          <p className="muted">Give people a role to let them write or edit.</p>
        </div>
      </div>
      <ul className="role-help">
        {ROLES.map((r) => <li key={r}><strong>{r}</strong> {ROLE_HELP[r]}</li>)}
      </ul>
      {error && <p className="alert">{error}</p>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Articles</th><th>Joined</th><th>Account</th></tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const self = u.id === me.id;
              return (
                <tr key={u.id} className={u.active ? '' : 'row-disabled'}>
                  <td className="cell-title">{u.name}{self && <span className="muted small"> (you)</span>}</td>
                  <td>{u.email}</td>
                  <td>
                    <select value={u.role} disabled={self} onChange={(e) => update(u, { role: e.target.value })} aria-label={`Role of ${u.name}`}>
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td>{u.posts}</td>
                  <td className="nowrap">{formatDate(u.createdAt)}</td>
                  <td>
                    <button type="button" className="btn btn-small btn-outline" disabled={self} onClick={() => update(u, { active: !u.active })}>
                      {u.active ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
