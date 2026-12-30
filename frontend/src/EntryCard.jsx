import { useState } from "react";

function EntryCard({
  entry, related = [], categories, isMenuOpen,
  onToggleMenu, onSave, onDelete, onToggleType, onOpen, onJump,
}) {
  const [draft, setDraft] = useState(null); // null means "not editing"
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    try {
      onSave(entry.id, {
        title: draft.title.trim(),
        category: draft.category,
        notes: draft.notes.trim(),
      });
      setDraft(null);
    } catch {
      setError("Could not save changes. Please try again.");
    }
  }

  const change = (field) => (event) =>
    setDraft({ ...draft, [field]: event.target.value });

  function choose(action) {
    action();
    onToggleMenu();
  }

  return (
    <article className="entry-card" id={`entry-${entry.id}`}>
      {draft ? (
        <form className="edit-form" onSubmit={handleSubmit}>
          <label>Title</label>
          <input value={draft.title} onChange={change("title")} required />

          <label>Category</label>
          <select value={draft.category} onChange={change("category")}>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <label>Notes</label>
          <textarea value={draft.notes} onChange={change("notes")} rows={4} required />

          {error && <p className="error-message">{error}</p>}

          <div className="card-actions">
            <button className="primary-button">Save</button>
            <button type="button" className="secondary-button" onClick={() => setDraft(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="entry-card-header">
            <span className="category-tag">{entry.category}</span>
            <button className="menu-button" aria-label={`Options for ${entry.title}`} onClick={onToggleMenu}>
              ⋯
            </button>
            {isMenuOpen && (
              <div className="entry-menu">
                <button onClick={() => choose(() => setDraft(entry))}>Edit</button>
                <button onClick={() => choose(() => onToggleType(entry.id))}>
                  {entry.type === "essay" ? "Move to Notes" : "Move to Essays"}
                </button>
                <button onClick={() => choose(() => onDelete(entry.id))}>Delete</button>
              </div>
            )}
          </div>

          <h2>
            <button className="related-link" onClick={() => onOpen(entry)}>
              {entry.title}
            </button>
          </h2>
          <p className="entry-notes">{entry.notes}</p>

          {related.length > 0 && (
            <p className="entry-related">
              <span>Connected to:</span>
              {related.map((item) => (
                <button key={item.id} type="button" className="related-link" onClick={() => onJump(item.id)}>
                  {item.title}
                </button>
              ))}
            </p>
          )}
        </>
      )}
    </article>
  );
}

export default EntryCard;