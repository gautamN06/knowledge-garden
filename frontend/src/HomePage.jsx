import GardenScene from "./GardenScene";

function countWords(text) {
  return text.split(/\s+/).filter(Boolean).length;
}

function HomePage({ entries, onOpen }) {
  const essays = entries.filter((e) => e.type === "essay");
  const stats = [
    { label: "Notes", value: entries.length - essays.length },
    { label: "Essays", value: essays.length },
    {
      label: "Words written",
      value: entries.reduce((sum, e) => sum + countWords(e.notes), 0),
    },
  ];
  // ids are timestamps, so the biggest ids are usually the newest
  const recent = [...entries].sort((a, b) => b.id - a.id).slice(0, 3);

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">YOUR PERSONAL KNOWLEDGE BASE</p>
          <h1>My Garden</h1>
          <p className="page-subtitle">Here's how it's growing.</p>
        </div>
      </header>

      <GardenScene entries={entries} onOpen={onOpen} />

      <div className="stats-row">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.label}>
            <strong>{stat.value.toLocaleString()}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>

      <h2>Recently planted</h2>
      {recent.length === 0 ? (
        <p>Nothing yet. Add your first note from the Notes page.</p>
      ) : (
        <ul>
          {recent.map((entry) => (
            <li key={entry.id}>
              <button className="related-link" onClick={() => onOpen(entry)}>
                {entry.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default HomePage;