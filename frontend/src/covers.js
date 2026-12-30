export const COVERS = {
  Dusk: "linear-gradient(135deg, #2d2a55, #e58c8a)",
  Meadow: "linear-gradient(135deg, #1e6f50, #cddf6c)",
  Ember: "linear-gradient(135deg, #6b2d1f, #f6b25e)",
  Ocean: "linear-gradient(135deg, #12404f, #8fd3ff)",
};

// a preset name, an image link, or nothing (then pick a preset by id)
export function coverStyle(entry) {
  const names = Object.keys(COVERS);
  const fallback = names[String(entry.id).length % names.length];
  if (entry.cover?.startsWith("http")) {
    return { backgroundImage: `url("${entry.cover}")` };
  }
  return { backgroundImage: COVERS[entry.cover] ?? COVERS[fallback] };
}