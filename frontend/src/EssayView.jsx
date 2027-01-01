import { coverStyle } from "./covers";

function EssayView({ entry, related, onBack, onOpen }) {
  const paragraphs = entry.notes.split(/\n+/).filter((p) => p.trim());
  const minutes = Math.ceil(entry.notes.split(/\s+/).length / 200);

  return (
    <article className="essay">
      <button className="secondary-button" onClick={onBack}>← Back</button>
      <div className="essay-hero" style={coverStyle(entry)} />
      <p className="eyebrow">
        {entry.category} · {minutes} min read
        {typeof entry.id === "number" &&
          ` · ${new Date(entry.id).toLocaleDateString(undefined, { dateStyle: "medium" })}`}
      </p>
      <h1>{entry.title}</h1>

      <div className="essay-body">
        {paragraphs.map((text, i) =>
          text.startsWith("## ") ? <h2 key={i}>{text.slice(3)}</h2> : <p key={i}>{text}</p>,
        )}
      </div>

      {related.length > 0 && (
        <footer>
          <h3>Keep reading</h3>
          {related.map((item) => (
            <button key={item.id} className="secondary-button" onClick={() => onOpen(item)}>
              {item.title}
            </button>
          ))}
        </footer>
      )}
    </article>
  );
}

export default EssayView;