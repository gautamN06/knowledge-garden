function ArticleView({ entry, onBack, backLabel, related, onOpen }) {
  return (
    <article>
      <button className="secondary-button" onClick={onBack}>
        ← Back to garden
      </button>
      <span className="category-tag">{entry.category}</span>
      <h1>{entry.title}</h1>
      <p style={{ whiteSpace: "pre-wrap" }}>{entry.notes}</p>
      {related.length > 0 && (
        <p className="entry-related">
          <span>Connected to:</span>
          {related.map((item) => (
            <button
              key={item.id}
              type="button"
              className="related-link"
              onClick={() => onOpen(item)}
            >
            {item.title}
            </button>
          ))}
        </p>
        )}
    </article>
  );
}

export default ArticleView;