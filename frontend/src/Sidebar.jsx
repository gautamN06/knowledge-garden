const PAGES = [
  { id: "garden", icon: "🌿", label: "My Garden" },
  { id: "notes", icon: "🗒️", label: "Notes" },
  { id: "essays", icon: "📝", label: "Essays" },
  { id: "chat", icon: "💬", label: "Ask Your Garden" },
  { id: "insights", icon: "🧭", label: "Insights" },
  { id: "map", icon: "🗺️", label: "Garden Map" },
];

function Sidebar({ activePage, goTo }) {
  return (
    <aside className="sidebar">
      <div className="logo">
        <span className="logo-icon">🌱</span>
        <span>Knowledge Garden</span>
      </div>

      <nav className="sidebar-nav">
        {PAGES.map((page) => (
          <button
            key={page.id}
            className={activePage === page.id ? "nav-item active" : "nav-item"}
            onClick={() => goTo(page.id)}
          >
            <span>{page.icon}</span> {page.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <p>Your personal space for ideas, knowledge, and connections.</p>
      </div>
    </aside>
  );
}

export default Sidebar;