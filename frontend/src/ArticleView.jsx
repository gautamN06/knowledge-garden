function ArticleView({ entry, onBack }) {
  return (
    <article>
      <button className="secondary-button" onClick={onBack}>
        ← Back to garden
      </button>
      <span className="category-tag">{entry.category}</span>
      <h1>{entry.title}</h1>
      <p style={{ whiteSpace: "pre-wrap" }}>{entry.notes}</p>
    </article>
  );
}

export default ArticleView;