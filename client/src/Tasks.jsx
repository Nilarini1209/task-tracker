import { useEffect, useState } from 'react';
import { api } from './api.js';
import TaskForm from './TaskForm.jsx';

const LABELS = { todo: 'To do', 'in-progress': 'In progress', done: 'Done' };

export default function Tasks({ onLogout }) {
  const [query, setQuery] = useState({ search: '', status: '', priority: '', order: 'asc', page: 1 });
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let stale = false; // ignore replies that arrive after a newer request
    setLoading(true);
    setError('');
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ ...query, limit: 5 });
        const [list, counts] = await Promise.all([api(`/tasks?${params}`), api('/tasks/stats')]);
        if (stale) return;
        // Deleting the last task on a page moves back one page
        if (list.pages && query.page > list.pages) return setQuery({ ...query, page: list.pages });
        setData(list);
        setStats(counts);
      } catch (err) {
        if (!stale) setError(err.message);
      }
      if (!stale) setLoading(false);
    }, 300);
    return () => { stale = true; clearTimeout(timer); };
  }, [query, version]);

  const change = (key) => (e) => setQuery({ ...query, [key]: e.target.value, page: 1 });
  const refresh = () => setVersion((v) => v + 1);

  async function remove(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await api(`/tasks/${task._id}`, { method: 'DELETE' });
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <header>
        <h1>Your tasks</h1>
        <button className="secondary" onClick={onLogout}>Log out</button>
      </header>

      {stats && (
        <dl className="summary">
          {Object.entries(LABELS).map(([key, label]) => (
            <div key={key} className={key}><dt>{label}</dt><dd>{stats[key]}</dd></div>
          ))}
        </dl>
      )}

      {editing ? (
        <TaskForm key={editing._id || 'new'} task={editing} onCancel={() => setEditing(null)}
          onSaved={() => { setEditing(null); refresh(); }} />
      ) : (
        <button onClick={() => setEditing({})}>Add task</button>
      )}

      <div className="row filters">
        <input aria-label="Search by title" placeholder="Search by title" value={query.search} onChange={change('search')} />
        <select aria-label="Status" value={query.status} onChange={change('status')}>
          <option value="">All statuses</option>
          {Object.entries(LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select aria-label="Priority" value={query.priority} onChange={change('priority')}>
          <option value="">All priorities</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
        </select>
        <select aria-label="Sort" value={query.order} onChange={change('order')}>
          <option value="asc">Earliest due first</option><option value="desc">Latest due first</option>
        </select>
      </div>

      {error && <p className="error" role="alert">{error} <button className="link" onClick={refresh}>Try again</button></p>}
      {loading && <p role="status">Loading tasks…</p>}
      {!loading && !error && data?.tasks.length === 0 && <p>No tasks found. Add one or change the filters.</p>}

      <ul>
        {data?.tasks.map((t) => (
          <li key={t._id} className={t.status}>
            <div>
              <h3>{t.title}</h3>
              {t.description && <p>{t.description}</p>}
              <small>
                {LABELS[t.status]}, {t.priority} priority, {t.dueDate ? `due ${new Date(t.dueDate).toLocaleDateString('en-IN', { timeZone: 'UTC' })}` : 'no due date'}
              </small>
            </div>
            <div className="row">
              <button className="secondary" onClick={() => { setEditing(t); window.scrollTo(0, 0); }}>Edit</button>
              <button className="secondary" onClick={() => remove(t)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      {data?.pages > 1 && (
        <nav className="row">
          <button className="secondary" disabled={query.page <= 1} onClick={() => setQuery({ ...query, page: query.page - 1 })}>Previous</button>
          <span>Page {query.page} of {data.pages}</span>
          <button className="secondary" disabled={query.page >= data.pages} onClick={() => setQuery({ ...query, page: query.page + 1 })}>Next</button>
        </nav>
      )}
    </main>
  );
}
