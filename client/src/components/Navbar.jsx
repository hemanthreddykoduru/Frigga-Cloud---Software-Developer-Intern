import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  return (
    <header className="nav">
      <Link to="/projects" className="brand">BugTrail</Link>
      <nav>
        {loading ? null : user ? (
          <>
            <span className="muted">{user.name}</span>
            <button className="btn-quiet" onClick={logout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Create account</Link>
          </>
        )}
      </nav>
    </header>
  );
}
