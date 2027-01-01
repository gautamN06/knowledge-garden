import { useState } from "react";
import EntryCard from "./EntryCard";
import { filterEntries } from "./storage";

const CATEGORIES = ["Book", "Person", "Movie", "Show", "Game", "Idea", "Other"];

function NotesPage({
  isEssays, entries, related, startTitle,
  onAdd, onSave, onDelete, onToggleType, onLoadSamples, onOpen,
}) {
  const [showForm, setShowForm] = useState(startTitle !== null);
  const [title, setTitle] = useState(startTitle ?? "");
  const [newCategory, setNewCategory] = useState("Book");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);

  const time = (e) => (typeof e.id === "number" ? e.id : 0); // samples go last
  const shown = filterEntries(entries, search, category)
    .filter((e) => (e.type === "essay") === isEssays)
    .sort((a, b) => time(b) - time(a));

  // runs a save and shows a message if it fails
  function attempt(action, message) {
    try {
      setError("");
      action();
      return true;
    } catch {
      setError(message);
      return false;
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const saved = attempt(
      () =>
        onAdd({
          title: title.trim(),
          category: newCategory,
          notes: notes.trim(),
          type: isEssays ? "essay" : "note",
        }),
      "Could not save entry. Please try again.",
    );
    if (!saved) return;
    setTitle("");
    setNewCategory("Book");
    setNotes("");
    setShowForm(false);
  }

  function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this entry?")) return;
    attempt(() => onDelete(id), "Could not delete entry. Please try again.");
  }

  function jumpToEntry(id) {
    const card = document.getElementById(`entry-${id}`);
    if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
    else onOpen(entries.find((e) => e.id === id));
  }

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">YOUR PERSONAL KNOWLEDGE BASE</p>
          <h1>{isEssays ? "Essays" : "Notes"}</h1>
          <p className="page-subtitle">Collect the things you learn and love.</p>
        </div>
        <button className="primary-button" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "+ Add Entry"}
        </button>
      </header>

      {showForm && (
        <form className="entry-form" onSubmit={handleSubmit}>
          <h2>Plant a new idea</h2>
          <label htmlFor="new-title">Title</label>
          <input id="new-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <label htmlFor="new-category">Category</label>
          <select id="new-category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
            {CATEGORIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <label htmlFor="new-notes">Notes</label>
          <textarea id="new-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} required />
          <button className="primary-button">Save Entry</button>
        </form>
      )}

      <div className="toolbar">
        <input
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search your garden..."
          aria-label="Search entries"
        />
        <select
          className="category-filter"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      {error && <p className="error-message">{error}</p>}

      {shown.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🌱</div>
          <h2>Your garden is waiting to grow</h2>
          <p>Add your first entry, or try a different search.</p>
          {!isEssays && !search && !category && (
            <button
              className="secondary-button"
              onClick={() => attempt(onLoadSamples, "Could not load sample notes.")}
            >
              Load sample notes
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="entry-count">
            {shown.length} {shown.length === 1 ? "entry" : "entries"}
          </p>
          <div className="entries-grid">
            {shown.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                related={related[entry.id]}
                categories={CATEGORIES}
                isMenuOpen={openMenuId === entry.id}
                onToggleMenu={() => setOpenMenuId(openMenuId === entry.id ? null : entry.id)}
                onSave={onSave}
                onDelete={handleDelete}
                onToggleType={onToggleType}
                onOpen={onOpen}
                onJump={jumpToEntry}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default NotesPage;