import { Link } from 'react-router-dom';
import { SeverityBadge } from './Badges.jsx';
import { TRANSITIONS, statusLabel } from '../constants.js';

export default function IssueCard({ issue, onMove }) {
  const next = TRANSITIONS[issue.status] || [];
  return (
    <article className={`issue-card sev-edge-${issue.severity}`}>
      <Link to={`/issues/${issue._id}`} className="issue-title">{issue.title}</Link>
      <div className="issue-meta">
        <SeverityBadge severity={issue.severity} />
        <span className="muted">{issue.assignee ? issue.assignee.name : 'Unassigned'}</span>
      </div>
      <label className="move">
        <span className="sr-only">Move issue</span>
        <select
          value=""
          onChange={(e) => e.target.value && onMove(issue, e.target.value)}
          aria-label={`Move "${issue.title}"`}
        >
          <option value="">Move to…</option>
          {next.map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </select>
      </label>
    </article>
  );
}
