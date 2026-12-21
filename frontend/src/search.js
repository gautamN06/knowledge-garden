// The text we embed for each note.
// Reflections use only the response, since their labels are all alike.
export const entryText = (entry) =>
  (entry.category === 'Reflection'
    ? entry.notes
    : `${entry.title}\n${entry.category}\n${entry.notes}`
  ).slice(0, 8000)
// similarity of two embeddings, higher = closer in meaning
export function cosineSimilarity(a, b) {
  let dot = 0
  let lengthA = 0
  let lengthB = 0

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    lengthA += a[i] * a[i]
    lengthB += b[i] * b[i]
  }

  return dot / (Math.sqrt(lengthA) * Math.sqrt(lengthB))
}

async function embed(texts) {
  const response = await fetch('/api/embed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts }),
  })

  if (!response.ok) throw new Error('Could not search your notes.')

  return (await response.json()).embeddings
}

// Returns the notes closest in meaning to the question.
// New or edited notes get embedded here, and `save` stores the result.
export async function findRelevant(question, entries, save, limit = 5) {
  if (entries.length === 0) return []

  const stale = entries.filter((e) => e.embeddedText !== entryText(e))

  for (let i = 0; i < stale.length; i += 50) {
    const batch = stale.slice(i, i + 50)
    const vectors = await embed(batch.map(entryText))

    batch.forEach((entry, j) => {
      entry.embedding = vectors[j]
      entry.embeddedText = entryText(entry)
    })
  }

  if (stale.length > 0) save(entries)

  const [questionVector] = await embed([question.slice(0, 8000)])

  return entries
    .map((entry) => ({
      entry,
      score: cosineSimilarity(questionVector, entry.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry: { id, title, category, notes } }) => ({
      id,
      title,
      category,
      notes,
    }))
}

// embeds notes that are new and edited, saving them 
// takes functions to read and save notes so it always save on top of 
// the latests notes and doesn't overwrite a note you added while it was waiting 

// Embeds any notes that are new or edited, then saves them.
// Takes functions to read and save notes, so it always saves on top of the
// latest notes and can't overwrite a note you added while it was waiting.
export async function embedMissing(getEntries, save) {
  const stale = getEntries().filter((e) => e.embeddedText !== entryText(e))
  const updates = new Map()

  for (let i = 0; i < stale.length; i += 50) {
    const batch = stale.slice(i, i + 50)
    const vectors = await embed(batch.map(entryText))

    batch.forEach((entry, j) => {
      updates.set(entry.id, {
        embedding: vectors[j],
        embeddedText: entryText(entry),
      })
    })
  }

  if (updates.size === 0) return

  const latest = getEntries().map((entry) => {
    const update = updates.get(entry.id)
    return update && update.embeddedText === entryText(entry)
      ? { ...entry, ...update }
      : entry
  })

  save(latest)
}

// The notes closest in meaning to one note (skips weak matches).
export function findRelated(entry, entries, limit = 3, minScore = 0.35) {
  if (!entry.embedding) return []

  return entries
    .filter((other) => other.id !== entry.id && other.embedding)
    .map((other) => ({
      id: other.id,
      title: other.title,
      score: cosineSimilarity(entry.embedding, other.embedding),
    }))
    .filter((other) => other.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}