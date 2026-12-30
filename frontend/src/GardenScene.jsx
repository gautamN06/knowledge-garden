import { useEffect, useRef, useState } from "react";

const W = 240;
const H = 135;
const PETALS = ["#d95763", "#fbb954", "#a884f3", "#4d9be6", "#f68181"];

// each letter is one pixel, "." is see-through
const PALETTE = { k: "#2e222f", h: "#4a3025", s: "#c98d65", g: "#1e9070", b: "#3d5a80", w: "#7a5236", l: "#239063", d: "#165a4c" };
const GARDENER = ["..hhhh..", ".hhhhhh.", ".hsssss.", ".sksks..", "..ssss..", ".gggggg.", "sggggggs", "..gggg..", "..bbbb..", "..b..b..", ".kk..kk."];
const FLOWER = ["..ppp..", ".ppypp.", "..ppp..", "...l...", ".ll.l..", "..lll..", "...l..."];
const TREE = [
  "....llllll....", "..llllllllll..", ".llplllllllll.", "lllllllllplldl",
  "llllllllllllld", "lllplllllllldd", ".lllllllplldd.", "..ddlllllddd..",
  ".....dwwd.....", "......ww......", "......ww......", ".....wwww.....",
];

function sprite(ctx, rows, x, y, petal, flip) {
  rows.forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c === ".") return;
      ctx.fillStyle = c === "p" ? petal : c === "y" ? "#fff3c4" : PALETTE[c];
      ctx.fillRect(Math.round(x) + (flip ? row.length - 1 - i : i), Math.round(y) + j, 1, 1);
    }),
  );
}

// spread plants over the field in staggered rows
function layout(entries) {
  const cols = Math.max(5, Math.ceil(Math.sqrt(entries.length * 2)));
  const rows = Math.ceil(entries.length / cols);
  return entries.map((entry, i) => {
    const row = Math.floor(i / cols);
    return {
      entry,
      x: 14 + (i % cols) * ((W - 40) / (cols - 1)) + (row % 2) * 10,
      y: 45 + row * Math.min(32, 75 / Math.max(1, rows - 1)),
      petal: PETALS[entry.id % PETALS.length],
    };
  });
}

function GardenScene({ entries, onOpen }) {
  const canvasRef = useRef(null);
  const player = useRef({ x: 116, y: 110, tx: 116, ty: 110, flip: false });
  const keys = useRef({});
  const [near, setNear] = useState(null);

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    const plants = layout(entries);
    let frame;
    let tick = 0;

    function loop() {
      tick++;
      const p = player.current;
      const k = keys.current;
      const dx = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0);
      const dy = (k.ArrowDown ? 1 : 0) - (k.ArrowUp ? 1 : 0);
      if (dx || dy) {
        p.tx = p.x + dx;
        p.ty = p.y + dy;
      }
      p.tx = Math.max(2, Math.min(W - 10, p.tx));
      p.ty = Math.max(30, Math.min(H - 12, p.ty));
      const dist = Math.hypot(p.tx - p.x, p.ty - p.y);
      const moving = dist > 0.5;
      if (moving) {
        const step = Math.min(0.8, dist);
        if (p.tx !== p.x) p.flip = p.tx < p.x;
        p.x += ((p.tx - p.x) / dist) * step;
        p.y += ((p.ty - p.y) / dist) * step;
      }

      // grass with a few fixed tufts
      ctx.fillStyle = "#91db69";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#62b34c";
      for (let i = 0; i < 90; i++) ctx.fillRect((i * 67) % W, (i * 41) % H, 2, 1);

      // draw from top to bottom so things lower down overlap
      const things = plants.map((plant) => ({
        y: plant.y,
        draw: () => {
          const bob = Math.floor(tick / 40 + plant.x) % 2;
          if (plant.entry.type === "essay") sprite(ctx, TREE, plant.x - 3, plant.y - 5, plant.petal);
          else sprite(ctx, FLOWER, plant.x, plant.y + bob, plant.petal);
        },
      }));
      things.push({
        y: p.y,
        draw: () => sprite(ctx, GARDENER, p.x, p.y - (moving && tick % 16 < 8 ? 1 : 0), null, p.flip),
      });
      things.sort((a, b) => a.y - b.y).forEach((t) => t.draw());

      const found = plants.find((plant) => Math.hypot(plant.x - p.x, plant.y - p.y) < 11);
      setNear(found ? found.entry : null);
      frame = requestAnimationFrame(loop);
    }

    loop();
    return () => cancelAnimationFrame(frame);
  }, [entries]);

  function walkTo(event) {
    const box = event.currentTarget.getBoundingClientRect();
    player.current.tx = ((event.clientX - box.left) / box.width) * W - 4;
    player.current.ty = ((event.clientY - box.top) / box.height) * H - 6;
  }

  function onKey(event, down) {
    if (event.key.startsWith("Arrow")) {
      event.preventDefault();
      keys.current[event.key] = down;
    } else if (down && event.key === "Enter" && near) onOpen(near);
  }

  return (
    <div style={{ marginBottom: 18, border: "4px solid #2e222f", background: "#2e222f", fontFamily: "monospace" }}>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        tabIndex={0}
        aria-label="Your garden. Use arrow keys to walk and Enter to read."
        onClick={walkTo}
        onKeyDown={(e) => onKey(e, true)}
        onKeyUp={(e) => onKey(e, false)}
        onBlur={() => (keys.current = {})}
        style={{ width: "100%", display: "block", imageRendering: "pixelated", cursor: "pointer" }}
      />
      <div style={{ color: "#fff", padding: "12px 14px", minHeight: 48, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <span>{near ? `Oh, "${near.title}". Want to read it again?` : "Click the grass or use the arrow keys to walk up to a plant."}</span>
        {near && <button onClick={() => onOpen(near)}>Read</button>}
      </div>
    </div>
  );
}

export default GardenScene;