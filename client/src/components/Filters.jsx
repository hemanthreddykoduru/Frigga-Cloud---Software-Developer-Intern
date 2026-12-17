import { SEVERITIES, cap } from '../constants.js';

export default function Filters({ filters, setFilters, members }) {
  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));
  return (
    <div className="filters">
      <input type="search" placeholder="Search issues" value={filters.q} onChange={set('q')} aria-label="Search issues" />
      <select value={filters.severity} onChange={set('severity')} aria-label="Filter by severity">
        <option value="">Any severity</option>
        {SEVERITIES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
      </select>
      <select value={filters.assignee} onChange={set('assignee')} aria-label="Filter by assignee">
        <option value="">Anyone</option>
        {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
      </select>
    </div>
  );
}
