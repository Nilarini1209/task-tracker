import { useState } from 'react';
import { api } from './api.js';

export default function Auth({ onLogin }) {
  const [isRegister, setRegister] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const body = Object.fromEntries(new FormData(e.target));
      const { token } = await api(`/auth/${isRegister ? 'register' : 'login'}`, { method: 'POST', body });
      onLogin(token);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <h1>{isRegister ? 'Create your account' : 'Log in to Task Tracker'}</h1>
      <form onSubmit={submit} className="panel">
        {isRegister && <label>Name<input name="name" required /></label>}
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" minLength={isRegister ? 8 : undefined} required /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}</button>
      </form>
      <button className="link" onClick={() => { setRegister(!isRegister); setError(''); }}>
        {isRegister ? 'I already have an account' : 'Create an account'}
      </button>
    </main>
  );
}
