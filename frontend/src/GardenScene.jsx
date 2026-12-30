import { useState } from "react";
import { groupNotes } from "./grouping";

const COLORS = ["#e2685c", "#e9a23b", "#8d6cc4", "#4f8fd0", "#d9699f", "#3fa7a0"];

function GardenScene({ entries, onOpen }) {
  const [hovered, setHovered] = useState(null);
  const hour = new Date().getHours();
  const night = hour < 6 || hour >= 19;

  // entries with a shared theme get the same color
  const colors = {};
  groupNotes(entries, 0.3).forEach((group, i) => {
    if (group.length > 1) group.forEach((e) => (colors[e.id] = COLORS[i % COLORS.length]));
  });

  const plants = entries.map((entry, i) => {
    const words = entry.notes.split(/\s+/).filter(Boolean).length;
    const back = i % 2 === 1;
    return {
      entry,
      back,
      x: 40 + ((i + 0.5) * 720) / entries.length,
      ground: back ? 232 : 262,
      height: 35 + Math.min(Math.sqrt(words) * 4, 100),
      color: colors[entry.id] || "#f2c94c",
    };
  });
  // draw the back row first so the front row overlaps it
  plants.sort((a, b) => b.back - a.back);
  const active = plants.find((p) => p.entry.id === hovered);

  return (
    <svg viewBox="0 0 800 300" width="100%" style={{ borderRadius: "4px 28px", marginBottom: 24, display: "block" }}>
      <style>{`
        .plant { cursor: pointer; transform-origin: bottom; transform-box: fill-box; animation: grow 1s ease-out both, sway 5s ease-in-out 1s infinite; }
        @keyframes grow { from { transform: scale(0); } }
        @keyframes sway { 50% { transform: rotate(2.5deg); } }
        @media (prefers-reduced-motion: reduce) { .plant { animation: none; } }
      `}</style>

      <rect width="800" height="300" fill={night ? "#1d2b4a" : "#cfeaf5"} />
      <circle cx="710" cy="60" r="28" fill={night ? "#f4f1d8" : "#ffd766"} />
      {night &&
        [60, 150, 240, 330, 430, 520, 610].map((x, i) => (
          <circle key={x} cx={x} cy={30 + ((i * 37) % 70)} r="1.8" fill="#fff" />
        ))}
      <path d="M0 215 Q200 165 420 215 T800 205 V300 H0 Z" fill="#8fc27a" />
      <path d="M0 250 Q260 220 520 252 T800 245 V300 H0 Z" fill="#5f9e5a" />

      {plants.map(({ entry, x, ground, height, color }) => (
        <g
          key={entry.id}
          transform={`translate(${x} ${ground})`}
          onClick={() => onOpen(entry)}
          onMouseEnter={() => setHovered(entry.id)}
          onMouseLeave={() => setHovered(null)}
        >
          <g className="plant">
            {entry.type === "essay" ? (
              <>
                <rect x="-5" y={-height} width="10" height={height} rx="3" fill="#7a5236" />
                <circle cy={-height} r="24" fill={color} />
                <circle cx="-18" cy={14 - height} r="16" fill={color} />
                <circle cx="18" cy={14 - height} r="16" fill={color} />
              </>
            ) : (
              <>
                <line y2={-height} stroke="#2f6b3a" strokeWidth="3" />
                <ellipse cx="7" cy={-height / 2} rx="8" ry="4" fill="#2f6b3a" />
                {[0, 72, 144, 216, 288].map((angle) => (
                  <circle key={angle} cy={-height - 8} r="6" fill={color} transform={`rotate(${angle} 0 ${-height})`} />
                ))}
                <circle cy={-height} r="5" fill="#fff3c4" />
              </>
            )}
          </g>
        </g>
      ))}

      <text x="400" y="290" textAnchor="middle" fontSize="15" fill="#fff">
        {active ? active.entry.title : entries.length ? "Hover over a plant" : "Add a note to plant your first seed"}
      </text>
    </svg>
  );
}

export default GardenScene;