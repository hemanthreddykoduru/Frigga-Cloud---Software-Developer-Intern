import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import client from '../api/client.js';
import Comments from '../components/Comments.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import IssueForm from '../components/IssueForm.jsx';
import { SeverityBadge, StatusBadge } from '../components/Badges.jsx';
import { TRANSITIONS, idOf, statusLabel } from '../constants.js';

export default function IssueDetail() {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [members, setMembers] = useState([]);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    client.get(`/issues/${issueId}`)
      .then(async (res) => {
        setIssue(res.data.issue);
        const p = await client.get(`/projects/${idOf(res.data.issue.project)}`);
        setMembers(p.data.project.members);
      })
      .catch(setError);
  }, [issueId]);

  const save = async (values) => {
    const res = await client.patch(`/issues/${issueId}`, values);
    setIssue(res.data.issue);
    setEditing(false);
  };

  const changeStatus = async (status) => {
    if (!status) return;
    setError(null);
    try {
      const res = await client.patch(`/issues/${issueId}/status`, { status });
      setIssue(res.data.issue);
    } catch (err) {
      setError(err);
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this issue and its comments?')) return;
    try {
      await client.delete(`/issues/${issueId}`);
      navigate(`/projects/${idOf(issue.project)}`);
    } catch (err) {
      setError(err);
    }
  };

  if (!issue) return (
    <>
      <ErrorBanner error={error} />
      {!error && (
        <div className="card">
          <div className="skeleton skeleton-line" style={{ width: '50%', height: '1.5rem' }} />
          <div className="skeleton skeleton-line" style={{ width: '85%' }} />
          <div className="skeleton skeleton-line" style={{ width: '65%' }} />
        </div>
      )}
    </>
  );

  return (
    <section>
      <p><Link to={`/projects/${idOf(issue.project)}`}>← Board</Link></p>
      <ErrorBanner error={error} />

      {editing ? (
        <IssueForm initial={issue} members={members} submitLabel="Save changes" onSubmit={save} onCancel={() => setEditing(false)} />
      ) : (
        <article className="panel issue-detail">
          <h1>{issue.title}</h1>
          <div className="issue-meta">
            <StatusBadge status={issue.status} />
            <SeverityBadge severity={issue.severity} />
          </div>
          <p className="description">{issue.description || <span className="muted">No description.</span>}</p>
          <dl className="facts">
            <dt>Reporter</dt><dd>{issue.reporter?.name ?? 'Unknown'}</dd>
            <dt>Assignee</dt><dd>{issue.assignee?.name ?? 'Unassigned'}</dd>
            <dt>Created</dt><dd>{new Date(issue.createdAt).toLocaleString()}</dd>
          </dl>
          <div className="row actions">
            <label className="inline">
              Status
              <select value="" onChange={(e) => changeStatus(e.target.value)}>
                <option value="">{statusLabel(issue.status)} (change…)</option>
                {(TRANSITIONS[issue.status] || []).map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
              </select>
            </label>
            <button className="btn-quiet" onClick={() => setEditing(true)}>Edit</button>
            <button className="btn-danger" onClick={remove}>Delete</button>
          </div>
        </article>
      )}

      <Comments issueId={issueId} />
    </section>
  );
}
