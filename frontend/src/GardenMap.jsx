import { useState } from "react";
import { groupNotes } from "./grouping";

const COLORS = ["#4a7c59", "#c2703d", "#4f6d9a", "#8a5a83", "#b08d2f", "#3f8a8c"];

function GardenMap({ entries, related, onOpen }) {
  const [hovered, setHovered] = useState(null);
  const [showLines, setShowLines] = useState(false);

  // biggest clusters first
  const groups = groupNotes(entries, 0.3).sort((a, b) => b.length - a.length);
  const columns = Math.ceil(Math.sqrt(groups.length)) || 1;
  const cell = Math.max(180, 60 * Math.sqrt(groups[0]?.length || 1) + 100);

  const points = groups.flatMap((group, g) => {
    const row = Math.floor(g / columns);
    // shift every other row so it looks less like a grid
    const cx = (g % columns) * cell + cell / 2 + (row % 2) * (cell / 4);
    const cy = row * cell + cell / 2;
    const color = group.length > 1 ? COLORS[g % COLORS.length] : "#999";

    return group.map((entry, i) => {
      // spiral outward from the middle of the cluster
      const r = group.length > 1 ? 32 * Math.sqrt(i + 0.5) : 0;
      const angle = i * 2.4;
      return {
        ...entry,
        cluster: g,
        color,
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
      };
    });
  });

  const active = points.find((p) => p.id === hovered);
  const width = columns * cell + cell / 4;
  const height = Math.ceil(groups.length / columns) * cell;

  return (
    <div>
      <button className="secondary-button" onClick={() => setShowLines(!showLines)}>
        {showLines ? "Hide connections" : "Show connections"}
      </button>

      <svg viewBox={`0 0 ${width} ${height}`} width="100%">
        {showLines &&
          points.map((p) =>
            (related[p.id] || []).map((item) => {
              const other = points.find((q) => q.id === item.id);
              if (!other) return null;

              return (
                <line
                  key={`${p.id}-${item.id}`}
                  x1={p.x}
                  y1={p.y}
                  x2={other.x}
                  y2={other.y}
                  stroke="#4a7c59"
                  strokeOpacity="0.4"
                />
              );
            }),
          )}

        {points.map((p) => (
          <g
            key={p.id}
            onClick={() => onOpen(p)}
            onMouseEnter={() => setHovered(p.id)}
            onMouseLeave={() => setHovered(null)}
            opacity={!active || active.cluster === p.cluster ? 1 : 0.25}
            style={{ cursor: "pointer" }}
          >
            <circle cx={p.x} cy={p.y} r="8" fill={p.color} />
            <text x={p.x} y={p.y - 13} textAnchor="middle" fontSize="12">
              {p.title}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default GardenMap;