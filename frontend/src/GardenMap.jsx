function GardenMap({ entries, related }) {
  const points = entries.map((entry, i) => {
    const angle = (i / entries.length) * 2 * Math.PI;
    return {
      ...entry,
      x: 400 + 220 * Math.cos(angle),
      y: 300 + 220 * Math.sin(angle),
    };
  });

  return (
    <svg viewBox="0 0 800 600" width="100%">
    {points.map((p) =>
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
            strokeOpacity="0.3"
        />
        );
    }),
    )}
      {points.map((p) => (
        <g key={p.id}>
          <circle cx={p.x} cy={p.y} r="8" fill="#4a7c59" />
          <text x={p.x} y={p.y - 14} textAnchor="middle" fontSize="12">
            {p.title}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default GardenMap;