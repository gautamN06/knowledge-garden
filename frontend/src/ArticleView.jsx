function ArticleView({ entry, onBack, backLabel, related, onOpen }) {
  return (
    <article>
      <button className="secondary-button" onClick={onBack}>
        ←{backLabel}
      </button>
      <span className="category-tag">{entry.category}</span>
      <h1>{entry.title}</h1>
      <p style={{ whiteSpace: "pre-wrap" }}>{entry.notes}</p>
      {related.length > 0 && (
        <p className="entry-related">
          <span className="category-tag">{entry.category}</span>
          {typeof entry.id === "number" && (
            <small style={{ marginLeft: 10 }}>
              {new Date(entry.id).toLocaleDateString(undefined, { dateStyle: "medium" })}
            </small>
          )}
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