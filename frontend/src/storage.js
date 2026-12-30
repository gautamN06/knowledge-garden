const STORAGE_KEY = "knowledge-garden-entries";

export function getSavedEntries() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function filterEntries(entries, search, category) {
  const query = search.trim().toLowerCase();

  return entries.filter((entry) => {
    const matchesSearch =
      !query ||
      entry.title.toLowerCase().includes(query) ||
      entry.notes.toLowerCase().includes(query);

    const matchesCategory = !category || entry.category === category;

    return matchesSearch && matchesCategory;
  });
}
