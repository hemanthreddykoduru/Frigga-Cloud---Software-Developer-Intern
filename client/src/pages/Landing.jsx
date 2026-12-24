import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Landing() {
  const { user } = useAuth();

  return (
    <section style={{ maxWidth: '720px', margin: '2rem auto' }}>
      <p className="muted" style={{ marginBottom: '0.5rem' }}>
        Technical Assessment — Software Developer Intern | Frigga Cloud
      </p>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>BugTrail</h1>
      <p style={{ fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
        A lightweight MERN issue tracker for teams. Create projects, manage members, log bugs with
        severity, move issues through an enforced status workflow, and discuss them in comments.
      </p>

      <div className="row" style={{ gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {user ? (
          <Link to="/projects"><button type="button">Go to Projects</button></Link>
        ) : (
          <>
            <Link to="/login"><button type="button">Log in</button></Link>
            <Link to="/register"><button type="button" className="btn-quiet">Create account</button></Link>
          </>
        )}
        <a
          href="https://github.com/hemanthreddykoduru/Frigga-Cloud---Software-Developer-Intern"
          target="_blank"
          rel="noreferrer"
        >
          <button type="button" className="btn-quiet">View on GitHub</button>
        </a>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h2 style={{ marginTop: 0 }}>Key Features</h2>
        <ul style={{ margin: 0, paddingLeft: '1.25rem', lineHeight: 1.7 }}>
          <li>JWT authentication &amp; per-project membership permissions</li>
          <li>Kanban board with enforced status workflow (<code>open → in_progress → in_review → done</code>)</li>
          <li>Search and filter issues by severity and assignee</li>
          <li>Full CRUD for projects, issues, members, and comments</li>
        </ul>
      </div>

      {!user && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Demo Account</h2>
          <p className="muted" style={{ margin: 0 }}>
            Email: <code>hemanth@bugtrail.dev</code> &nbsp;|&nbsp; Password: <code>BugTrail123!</code>
          </p>
        </div>
      )}
    </section>
  );
}
