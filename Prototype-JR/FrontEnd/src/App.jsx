import { useState, useEffect } from "react";

const API = "http://localhost:5000/api";

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

// ── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const ok = status === "ok";
  return (
    <span className={`badge ${ok ? "badge-ok" : "badge-err"}`}>
      <span className="badge-dot" />
      {ok ? "Flask connected" : "Flask offline"}
    </span>
  );
}

function NoteCard({ note, onDelete }) {
  return (
    <article className="card">
      <header className="card-header">
        <h3 className="card-title">{note.title}</h3>
        <button className="btn-delete" onClick={() => onDelete(note.id)} title="Delete">✕</button>
      </header>
      <p className="card-body">{note.body}</p>
      <time className="card-time">{formatDate(note.created_at)}</time>
    </article>
  );
}

function AddNoteForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setLoading(true);
    await onAdd({ title, body });
    setTitle("");
    setBody("");
    setLoading(false);
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2 className="form-heading">New Note</h2>
      <input
        className="input"
        placeholder="Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        required
      />
      <textarea
        className="textarea"
        placeholder="What's on your mind?"
        value={body}
        onChange={e => setBody(e.target.value)}
        rows={3}
        required
      />
      <button className="btn-submit" type="submit" disabled={loading}>
        {loading ? "Saving…" : "Add Note →"}
      </button>
    </form>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [notes, setNotes] = useState([]);
  const [serverStatus, setServerStatus] = useState(null);
  const [error, setError] = useState(null);

  // Health check
  useEffect(() => {
    fetch(`${API}/health`)
      .then(r => r.json())
      .then(d => setServerStatus(d.status))
      .catch(() => setServerStatus("error"));
  }, []);

  // Load notes
  useEffect(() => {
    fetch(`${API}/notes`)
      .then(r => r.json())
      .then(setNotes)
      .catch(() => setError("Could not load notes. Is the Flask server running?"));
  }, []);

  async function addNote(data) {
    try {
      const res = await fetch(`${API}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const newNote = await res.json();
      setNotes(prev => [newNote, ...prev]);
    } catch {
      setError("Failed to save note.");
    }
  }

  async function deleteNote(id) {
    try {
      await fetch(`${API}/notes/${id}`, { method: "DELETE" });
      setNotes(prev => prev.filter(n => n.id !== id));
    } catch {
      setError("Failed to delete note.");
    }
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div>
            <h1 className="logo">NoteStack</h1>
            <p className="tagline">React + Flask full-stack demo</p>
          </div>
          <StatusBadge status={serverStatus} />
        </div>

        {/* Architecture pill strip */}
        <div className="arch-strip">
          <span className="arch-pill react">React</span>
          <span className="arch-arrow">fetch() ⟶</span>
          <span className="arch-pill flask">Flask /api</span>
          <span className="arch-arrow">⟶ JSON</span>
          <span className="arch-pill mem">In-memory DB</span>
        </div>
      </header>

      {/* Main */}
      <main className="main">
        {error && (
          <div className="error-banner">⚠ {error}</div>
        )}

        <div className="layout">
          {/* Sidebar: form */}
          <aside className="sidebar">
            <AddNoteForm onAdd={addNote} />

            <div className="endpoints">
              <h3 className="endpoints-title">Flask endpoints</h3>
              <ul className="endpoint-list">
                <li><code>GET  /api/health</code></li>
                <li><code>GET  /api/notes</code></li>
                <li><code>POST /api/notes</code></li>
                <li><code>DEL  /api/notes/:id</code></li>
              </ul>
            </div>
          </aside>

          {/* Feed: notes */}
          <section className="feed">
            <h2 className="feed-heading">
              {notes.length} note{notes.length !== 1 ? "s" : ""} from Flask
            </h2>
            {notes.length === 0 && !error && (
              <p className="empty">No notes yet. Add one →</p>
            )}
            <div className="grid">
              {[...notes].reverse().map(note => (
                <NoteCard key={note.id} note={note} onDelete={deleteNote} />
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
