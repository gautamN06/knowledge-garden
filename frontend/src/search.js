// The text we embed for each note
export const entryText = (entry) =>
  `${entry.title}\n${entry.category}\n${entry.notes}`.slice(0, 8000)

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