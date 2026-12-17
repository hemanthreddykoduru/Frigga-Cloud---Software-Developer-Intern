import { useEffect, useState } from 'react';
import client from '../api/client.js';
import ErrorBanner from './ErrorBanner.jsx';

export default function Comments({ issueId }) {
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    client.get(`/issues/${issueId}/comments`)
      .then((res) => setComments(res.data.comments))
      .catch(setError);
  }, [issueId]);

  const add = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await client.post(`/issues/${issueId}/comments`, { body: body.trim() });
      setComments((c) => [...c, res.data.comment]);
      setBody('');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="comments">
      <h2>Comments</h2>
      <ErrorBanner error={error} />
      {comments.length === 0 && <p className="muted">No comments yet. Add the first one below.</p>}
      <ul className="comment-list">
        {comments.map((c) => (
          <li key={c._id}>
            <div className="comment-head">
              <strong>{c.author?.name ?? 'Unknown'}</strong>
              <time className="muted" dateTime={c.createdAt}>{new Date(c.createdAt).toLocaleString()}</time>
            </div>
            <p>{c.body}</p>
          </li>
        ))}
      </ul>
      <form className="form" onSubmit={add}>
        <label>
          Add a comment
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} maxLength={2000} required />
        </label>
        <div className="row actions">
          <button type="submit" disabled={busy || !body.trim()}>{busy ? 'Posting…' : 'Post comment'}</button>
        </div>
      </form>
    </section>
  );
}
