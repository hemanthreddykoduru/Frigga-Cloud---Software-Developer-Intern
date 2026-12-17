import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await register(name.trim(), email, password);
      navigate('/projects');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="narrow">
      <h1>Create account</h1>
      <form className="form panel" onSubmit={submit}>
        <ErrorBanner error={error} />
        <label>Name<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} autoComplete="name" /></label>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" /><span className="hint">At least 8 characters.</span></label>
        <div className="row actions"><button type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button></div>
      </form>
      <p className="muted">Already registered? <Link to="/login">Log in</Link>.</p>
    </section>
  );
}
