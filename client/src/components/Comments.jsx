import { useEffect, useState } from 'react';
import client from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorBanner from './ErrorBanner.jsx';

export default function Comments({ issueId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editBody, setEditBody] = useState('');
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

  const saveEdit = async (id) => {
    setError(null);
    try {
      const res = await client.patch(`/comments/${id}`, { body: editBody.trim() });
      setComments((list) => list.map((c) => (c._id === id ? res.data.comment : c)));
      setEditingId(null);
    } catch (err) {
      setError(err);
    }
  };

  const remove = async (id) => {
    setError(null);
    try {
      await client.delete(`/comments/${id}`);
      setComments((list) => list.filter((c) => c._id !== id));
    } catch (err) {
      setError(err);
    }
  };

  return (
    <section className="comments">
      <h2>Comments</h2>
      <ErrorBanner error={error} />
      {comments.length === 0 && <p className="muted">No comments yet. Add the first one below.</p>}
      <ul className="comment-list">
        {comments.map((c) => {
          const isAuthor = user && (c.author?._id === user._id || c.author === user._id);
          return (
            <li key={c._id}>
              <div className="comment-head">
                <strong>{c.author?.name ?? 'Unknown'}</strong>
                <div className="row" style={{ gap: '0.5rem', alignItems: 'center' }}>
                  <time className="muted" dateTime={c.createdAt}>{new Date(c.createdAt).toLocaleString()}</time>
                  {isAuthor && editingId !== c._id && (
                    <>
                      <button type="button" className="btn-quiet" onClick={() => { setEditingId(c._id); setEditBody(c.body); }}>Edit</button>
                      <button type="button" className="btn-quiet" onClick={() => remove(c._id)}>Delete</button>
                    </>
                  )}
                </div>
              </div>
              {editingId === c._id ? (
                <div className="form" style={{ marginTop: '0.5rem' }}>
                  <textarea value={editBody} onChange={(e) => setEditBody(e.target.value)} rows={2} maxLength={2000} />
                  <div className="row" style={{ gap: '0.5rem' }}>
                    <button type="button" disabled={!editBody.trim()} onClick={() => saveEdit(c._id)}>Save</button>
                    <button type="button" className="btn-quiet" onClick={() => setEditingId(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <p>{c.body}</p>
              )}
            </li>
          );
        })}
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
