import { cap, statusLabel } from '../constants.js';

export function SeverityBadge({ severity }) {
  return <span className={`badge sev-${severity}`}>{cap(severity)}</span>;
}

export function StatusBadge({ status }) {
  return <span className={`badge status-${status}`}>{statusLabel(status)}</span>;
}
