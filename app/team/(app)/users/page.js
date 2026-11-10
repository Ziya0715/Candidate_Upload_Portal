'use client';

import { useEffect, useState } from 'react';
import ui from '@/components/ui.module.scss';
import { ROLE_LABELS, teamFetch } from '@/components/team/client';
import SuccessPopup from '@/components/team/SuccessPopup';
import styles from '@/components/team/team.module.scss';

const EMPTY = { name: '', email: '', password: '', role: 'team_member', teamId: '', isActive: true, canCreateTasks: false, canManageMembers: false };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState('');
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function load() {
    teamFetch(`/api/team/users?q=${encodeURIComponent(query)}`).then((data) => setUsers(data.users || [])).catch((loadError) => setError(loadError.message));
  }

  useEffect(() => {
    load();
    teamFetch('/api/team/teams').then((data) => setTeams(data.teams || [])).catch(() => {});
  }, []);

  async function save(event) {
    event.preventDefault();
    setError('');
    try {
      await teamFetch(editing ? `/api/team/users/${editing}` : '/api/team/users', {
        method: editing ? 'PATCH' : 'POST',
        body: JSON.stringify(form),
      });
      setForm(EMPTY);
      setEditing('');
      setOpen(false);
      setNotice(editing ? 'User updated.' : 'User created.');
      load();
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  function closeForm() {
    setOpen(false);
    setEditing('');
    setForm(EMPTY);
  }

  function editUser(user) {
    setEditing(user.id);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      teamId: user.team_id || '',
      isActive: Boolean(user.is_active),
      canCreateTasks: Boolean(user.can_create_tasks),
      canManageMembers: Boolean(user.can_manage_members),
    });
    setOpen(true);
  }

  return (
    <>
      <div className={styles.top}>
        <h1>Users</h1>
        <button className={ui.primary} type="button" onClick={() => { setEditing(''); setForm(EMPTY); setOpen(true); }}>Add user</button>
      </div>
      <form className={styles.filters} onSubmit={(event) => { event.preventDefault(); load(); }}>
        <input className={styles.control} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email" />
        <button className={ui.ghost} type="submit">Search</button>
      </form>
      {error ? <p className={ui.alert}>{error}</p> : null}
      <table className={styles.table}>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th></th></tr></thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{ROLE_LABELS[user.role] || user.role}</td>
              <td>{user.is_active ? 'Yes' : 'No'}</td>
              <td><button className={ui.ghost} type="button" onClick={() => editUser(user)}>Edit</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {open ? (
        <div className={styles.modal} onClick={closeForm}>
          <form className={`${styles.dialog} ${styles.detailDialog}`} onSubmit={save} onClick={(event) => event.stopPropagation()}>
            <div className={styles.dialogHead}>
              <h2>{editing ? 'Edit user' : 'Add user'}</h2>
              <button className={styles.close} type="button" aria-label="Close" onClick={closeForm}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
              </button>
            </div>
            <div className={styles.dialogScroll}>
              {error ? <p className={ui.alert}>{error}</p> : null}
              <div className={styles.form}>
                <label className={styles.field}>Name<input className={styles.control} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
                <label className={styles.field}>Email<input className={styles.control} type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
                <label className={styles.field}>{editing ? 'New password' : 'Password'}<input className={styles.control} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required={!editing} minLength={editing ? undefined : 8} /></label>
                <label className={styles.field}>Role
                  <select className={styles.control} value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
                    <option value="team_member">Team Member</option>
                    <option value="team_leader">Team Leader</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </label>
                <label className={styles.field}>Work Flow
                  <select className={styles.control} value={form.teamId} onChange={(event) => setForm({ ...form, teamId: event.target.value })}>
                    <option value="">None</option>
                    {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
                  </select>
                </label>
                {editing ? <label className={styles.row}><input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} /> Active</label> : null}
                <label className={styles.row}><input type="checkbox" checked={form.canCreateTasks} onChange={(event) => setForm({ ...form, canCreateTasks: event.target.checked })} /> Can create personal tasks</label>
                <label className={styles.row}><input type="checkbox" checked={form.canManageMembers} onChange={(event) => setForm({ ...form, canManageMembers: event.target.checked })} /> Can manage team members</label>
              </div>
              <button className={ui.primary} type="submit">{editing ? 'Save user' : 'Create user'}</button>
            </div>
          </form>
        </div>
      ) : null}
      <SuccessPopup message={notice} onClose={() => setNotice('')} />
    </>
  );
}
