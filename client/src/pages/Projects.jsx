import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client.js';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function Projects() {
  const [projects, setProjects] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    client.get('/projects').then((res) => setProjects(res.data.projects)).catch((e) => { setError(e); setProjects([]); });
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await client.post('/projects', { name: name.trim(), description });
      setProjects((p) => [res.data.project, ...(p || [])]);
      setName('');
      setDescription('');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <h1>Projects</h1>
      <ErrorBanner error={error} />
      <div className="split">
        <div>
          {projects === null && (
            <>
              <div className="skeleton skeleton-card" />
              <div className="skeleton skeleton-card" />
            </>
          )}
          {projects?.length === 0 && <p className="muted">No projects yet. Create your first one to start logging issues.</p>}
          <ul className="project-list">
            {projects?.map((p) => (
              <li key={p._id} className="panel">
                <Link to={`/projects/${p._id}`} className="issue-title">{p.name}</Link>
                {p.description && <p className="muted">{p.description}</p>}
              </li>
            ))}
          </ul>
        </div>
        <form className="form panel" onSubmit={create}>
          <h2>New project</h2>
          <label>Name<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} /></label>
          <label>Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={500} /></label>
          <div className="row actions"><button type="submit" disabled={busy || !name.trim()}>{busy ? 'Creating…' : 'Create project'}</button></div>
        </form>
      </div>
    </section>
  );
}
