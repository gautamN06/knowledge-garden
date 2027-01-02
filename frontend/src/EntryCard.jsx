import { useState } from "react";
import { COVERS, coverStyle } from "./covers";
import { supabase } from "./supabase";


function EntryCard({
  entry, related = [], categories, isMenuOpen,
  onToggleMenu, onSave, onDelete, onToggleType, onOpen, onJump,
}) {
  const [draft, setDraft] = useState(null); // null means "not editing"
  const [error, setError] = useState("");
  const isEssay = entry.type === "essay";

  async function uploadCover(event) {
    const file = event.target.files[0];
    if (!file) return;
    setError("");

    const { data } = await supabase.auth.getSession();
    if (!data.session) return setError("Log in to upload an image.");

    const path = `${data.session.user.id}/${Date.now()}`;
    const { error } = await supabase.storage.from("covers").upload(path, file);
    if (error) return setError(error.message);

    const url = supabase.storage.from("covers").getPublicUrl(path).data.publicUrl;
    setDraft((current) => current && { ...current, cover: url });
  }


  function handleSubmit(event) {
    event.preventDefault();
    try {
      onSave(entry.id, {
        title: draft.title.trim(),
        category: draft.category,
        notes: draft.notes.trim(),
        cover: draft.cover?.trim() ?? "",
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

          {isEssay && (
            <>
              <label>Cover (preset name or image link)</label>
              <input list="covers" value={draft.cover ?? ""} onChange={change("cover")} />
              <datalist id="covers">
                {Object.keys(COVERS).map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              <label>Or upload an image</label>
              <input type="file" accept="image/*" onChange={uploadCover} />
            </>
          )}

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
          {isEssay && <div className="essay-cover" style={coverStyle(entry)} />}

          <div className="entry-card-header">
            <span>
              <span className="category-tag">{entry.category}</span>
              {typeof entry.id === "number" && (
                <small style={{ marginLeft: 10, color: "var(--soft)" }}>
                  {new Date(entry.id).toLocaleDateString(undefined, {
                    month: "short", day: "numeric", year: "numeric",
                  })}
                </small>
              )}
            </span>
            <button className="menu-button" aria-label={`Options for ${entry.title}`} onClick={onToggleMenu}>
              ⋯
            </button>
            {isMenuOpen && (
              <div className="entry-menu">
                <button onClick={() => choose(() => setDraft(entry))}>Edit</button>
                <button onClick={() => choose(() => onToggleType(entry.id))}>
                  {isEssay ? "Move to Notes" : "Move to Essays"}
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
          <p className={isEssay ? "entry-notes essay-preview" : "entry-notes"}>{entry.notes}</p>
          {isEssay && <p>{Math.ceil(entry.notes.split(/\s+/).length / 200)} min read</p>}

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