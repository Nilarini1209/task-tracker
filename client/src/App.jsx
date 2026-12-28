import { useState } from 'react';
import Auth from './Auth.jsx';
import Tasks from './Tasks.jsx';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  const login = (t) => { localStorage.setItem('token', t); setToken(t); };
  const logout = () => { localStorage.removeItem('token'); setToken(null); };

  return token ? <Tasks onLogout={logout} /> : <Auth onLogin={login} />;
}
