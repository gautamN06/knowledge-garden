import { supabase } from "./supabase";

const STORAGE_KEY = "knowledge-garden-entries";
let userId = null; // null means logged out (guest)
let queue = Promise.resolve(); // uploads run one at a time, in order

const currentKey = () => (userId ? `${STORAGE_KEY}:${userId}` : STORAGE_KEY);

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}

export const getSavedEntries = () => read(currentKey());

export function saveEntries(entries) {
  const before = getSavedEntries();
  localStorage.setItem(currentKey(), JSON.stringify(entries));

  if (userId) {
    const uid = userId;
    queue = queue
      .then(() => upload(uid, before, entries))
      .catch((error) => console.error("Sync failed:", error));
  }
}

// send only what changed
async function upload(uid, before, after) {
  const old = new Map(before.map((e) => [e.id, JSON.stringify(e)]));
  const changed = after.filter((e) => old.get(e.id) !== JSON.stringify(e));
  const kept = new Set(after.map((e) => e.id));
  const removed = before.filter((e) => !kept.has(e.id)).map((e) => String(e.id));

  if (changed.length) {
    const rows = changed.map((e) => ({ user_id: uid, id: String(e.id), data: e }));
    const { error } = await supabase.from("entries").upsert(rows);
    if (error) throw error;
  }
  if (removed.length) {
    const { error } = await supabase.from("entries").delete().in("id", removed);
    if (error) throw error;
  }
}

// switch accounts; returns true if the screen needs refreshing
export async function loadUser(id) {
  if (id === userId) return false;
  userId = id;
  if (!id) return true;

  const { data, error } = await supabase.from("entries").select("data");
  if (error) {
    console.error("Load failed:", error);
    return true;
  }
  localStorage.setItem(currentKey(), JSON.stringify(data.map((row) => row.data)));

  const guest = read(STORAGE_KEY);
  if (!data.length && guest.length && window.confirm("Copy the notes on this device into your account?")) {
    saveEntries(guest);
  }
  return true;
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
