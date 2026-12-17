import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import client from '../api/client.js';
import ErrorBanner from '../components/ErrorBanner.jsx';
import Filters from '../components/Filters.jsx';
import IssueCard from '../components/IssueCard.jsx';
import IssueForm from '../components/IssueForm.jsx';
import { STATUSES } from '../constants.js';

export default function ProjectBoard() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState(null);
  const [filters, setFilters] = useState({ q: '', severity: '', assignee: '' });
  const [showForm, setShowForm] = useState(false);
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

  return (
    <section>
      <p><Link to="/projects">← Projects</Link></p>
      <div className="board-head">
        <div>
          <h1>{project?.name ?? 'Board'}</h1>
          {project?.description && <p className="muted">{project.description}</p>}
        </div>
        <button onClick={() => setShowForm((s) => !s)}>{showForm ? 'Close' : 'New issue'}</button>
      </div>

      <ErrorBanner error={error} />
      {showForm && (
        <IssueForm members={members} submitLabel="Create issue" onSubmit={createIssue} onCancel={() => setShowForm(false)} />
      )}

      <Filters filters={filters} setFilters={setFilters} members={members} />

      {issues === null ? (
        <p className="muted">Loading…</p>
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
