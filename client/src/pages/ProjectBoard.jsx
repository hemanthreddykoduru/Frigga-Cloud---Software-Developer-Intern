import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import client from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import Filters from '../components/Filters.jsx';
import IssueCard from '../components/IssueCard.jsx';
import IssueForm from '../components/IssueForm.jsx';
import { STATUSES } from '../constants.js';

export default function ProjectBoard() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState(null);
  const [filters, setFilters] = useState({ q: '', severity: '', assignee: '' });
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    client.get(`/projects/${projectId}`).then((res) => setProject(res.data.project)).catch(setError);
  }, [projectId]);

  // Refetch on filter change; debounce so typing in search does not fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      client.get(`/projects/${projectId}/issues`, { params })
        .then((res) => setIssues(res.data.issues))
        .catch((e) => { setError(e); setIssues([]); });
    }, 250);
    return () => clearTimeout(t);
  }, [projectId, filters]);

  const createIssue = async (values) => {
    const res = await client.post(`/projects/${projectId}/issues`, values);
    // Re-fetch so the new issue respects the active filters and has populated fields.
    setFilters((f) => ({ ...f }));
    setShowForm(false);
    return res;
  };

  const move = async (issue, status) => {
    setError(null);
    try {
      const res = await client.patch(`/issues/${issue._id}/status`, { status });
      setIssues((list) => list.map((i) => (i._id === issue._id ? res.data.issue : i)));
    } catch (err) {
      setError(err); // e.g. 409 "Cannot move issue from open to done"
    }
  };

  const members = project?.members ?? [];
  const isOwner = user && project && (project.owner?._id === user._id || project.owner === user._id);

  const startEdit = () => {
    setEditName(project.name);
    setEditDesc(project.description || '');
    setEditing(true);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await client.patch(`/projects/${projectId}`, { name: editName, description: editDesc });
      setProject(res.data.project);
      setEditing(false);
    } catch (err) {
      setError(err);
    }
  };

  const deleteProject = async () => {
    if (!window.confirm(`Delete "${project?.name}" and all its issues?`)) return;
    setError(null);
    try {
      await client.delete(`/projects/${projectId}`);
      navigate('/projects');
    } catch (err) {
      setError(err);
    }
  };

  const addMember = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await client.post(`/projects/${projectId}/members`, { email: memberEmail.trim() });
      setProject(res.data.project);
      setMemberEmail('');
    } catch (err) {
      setError(err);
    }
  };

  const removeMember = async (member) => {
    if (!window.confirm(`Remove ${member.name} from this project?`)) return;
    setError(null);
    try {
      const res = await client.delete(`/projects/${projectId}/members/${member._id}`);
      setProject(res.data.project);
    } catch (err) {
      setError(err);
    }
  };

  return (
    <section>
      <p><Link to="/projects">← Projects</Link></p>
      <div className="board-head">
        <div>
          <h1>{project?.name ?? 'Board'}</h1>
          {project?.description && <p className="muted">{project.description}</p>}
        </div>
        <div className="row" style={{ gap: '0.5rem' }}>
          {isOwner && (
            <>
              <button className="btn-quiet" onClick={startEdit}>Edit</button>
              <button className="btn-quiet" onClick={deleteProject}>Delete</button>
            </>
          )}
          <button onClick={() => setShowForm((s) => !s)}>{showForm ? 'Close' : 'New issue'}</button>
        </div>
      </div>

      {editing && (
        <form className="card" onSubmit={saveEdit} style={{ marginBottom: '1rem' }}>
          <label>Name <input value={editName} onChange={(e) => setEditName(e.target.value)} required /></label>
          <label>Description <textarea rows={2} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} /></label>
          <div className="row" style={{ gap: '0.5rem' }}>
            <button type="submit">Save</button>
            <button type="button" className="btn-quiet" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      )}

      {isOwner && (
        <form className="row" onSubmit={addMember} style={{ gap: '0.5rem', marginBottom: '0.75rem', alignItems: 'center' }}>
          <input
            type="email"
            placeholder="Add member by email…"
            value={memberEmail}
            onChange={(e) => setMemberEmail(e.target.value)}
            required
            style={{ maxWidth: '260px' }}
          />
          <button type="submit" className="btn-quiet">Add member</button>
        </form>
      )}

      {members.length > 0 && (
        <div className="row" style={{ gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}>
          <span className="muted" style={{ fontSize: '0.85rem' }}>Members:</span>
          {members.map((m) => {
            const isMemberOwner = (project?.owner?._id || project?.owner) === m._id;
            return (
              <span key={m._id} className="badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                {m.name}
                {isOwner && !isMemberOwner && (
                  <button
                    type="button"
                    onClick={() => removeMember(m)}
                    aria-label={`Remove ${m.name}`}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'inherit', fontWeight: 700 }}
                  >
                    ×
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}

      <ErrorBanner error={error} />
      {showForm && (
        <IssueForm members={members} submitLabel="Create issue" onSubmit={createIssue} onCancel={() => setShowForm(false)} />
      )}

      <Filters filters={filters} setFilters={setFilters} members={members} />

      {issues === null ? (
        <div className="board">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="col">
              <div className="skeleton skeleton-line" style={{ width: '55%' }} />
              <div className="skeleton skeleton-card" />
            </div>
          ))}
        </div>
      ) : (
        <div className="board">
          {STATUSES.map((col) => {
            const items = issues.filter((i) => i.status === col.value);
            return (
              <section key={col.value} className="column" aria-label={col.label}>
                <h2>{col.label} <span className="count">{items.length}</span></h2>
                {items.length === 0 && <p className="muted empty">Nothing here.</p>}
                {items.map((issue) => <IssueCard key={issue._id} issue={issue} onMove={move} />)}
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}
