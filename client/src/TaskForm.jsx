import { useState } from 'react';
import { api } from './api.js';

export default function TaskForm({ task, onSaved, onCancel }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body = Object.fromEntries(new FormData(e.target));
    body.dueDate = body.dueDate || null;
    try {
      await api(task._id ? `/tasks/${task._id}` : '/tasks', { method: task._id ? 'PATCH' : 'POST', body });
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel">
      <h2>{task._id ? 'Edit task' : 'Add task'}</h2>
      <label>Title<input name="title" defaultValue={task.title} maxLength={100} required /></label>
      <label>Description<textarea name="description" defaultValue={task.description} maxLength={1000} /></label>
      <div className="row">
        <label>Status
          <select name="status" defaultValue={task.status || 'todo'}>
            <option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option>
          </select>
        </label>
        <label>Priority
          <select name="priority" defaultValue={task.priority || 'medium'}>
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
        </label>
        <label>Due date<input name="dueDate" type="date" defaultValue={task.dueDate?.slice(0, 10)} /></label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button disabled={busy}>{busy ? 'Saving…' : 'Save task'}</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
