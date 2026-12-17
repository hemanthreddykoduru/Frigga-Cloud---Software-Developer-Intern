import { useState } from 'react';
import ErrorBanner from './ErrorBanner.jsx';
import { SEVERITIES, cap, idOf } from '../constants.js';

// Used for creating (board) and editing (detail). onSubmit(values) may throw; the error is shown here.
export default function IssueForm({ initial, members = [], submitLabel, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [severity, setSeverity] = useState(initial?.severity ?? 'medium');
  const [assignee, setAssignee] = useState(idOf(initial?.assignee) ?? '');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onSubmit({ title: title.trim(), description, severity, assignee: assignee || null });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form panel" onSubmit={submit}>
      <ErrorBanner error={error} />
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} required />
      </label>
      <label>
        Description
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={4000} />
      </label>
      <div className="row">
        <label>
          Severity
          <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
            {SEVERITIES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
          </select>
        </label>
        <label>
          Assignee
          <select value={assignee} onChange={(e) => setAssignee(e.target.value)}>
            <option value="">Unassigned</option>
            {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
          </select>
        </label>
      </div>
      <div className="row actions">
        <button type="submit" disabled={busy || !title.trim()}>{busy ? 'Saving…' : submitLabel}</button>
        {onCancel && <button type="button" className="btn-quiet" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
