export const STATUSES = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'in_review', label: 'In review' },
  { value: 'done', label: 'Done' },
];

export const SEVERITIES = ['low', 'medium', 'high', 'critical'];

// Mirrors the server workflow for UX only. The API is the source of truth (409 on invalid moves).
export const TRANSITIONS = {
  open: ['in_progress'],
  in_progress: ['in_review', 'open'],
  in_review: ['done', 'in_progress'],
  done: ['open'],
};

export const statusLabel = (value) => STATUSES.find((s) => s.value === value)?.label ?? value;
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const idOf = (x) => (x && typeof x === 'object' ? x._id : x);
