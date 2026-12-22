import { chunkNote } from './chunk.js'

// The text we embed for each note.
// Reflections use only the response, since their labels are all alike.
export const entryText = (entry) =>
  (entry.category === 'Reflection'
    ? entry.notes
    : `${entry.title}\n${entry.category}\n${entry.notes}`
  ).slice(0, 8000)

export const chunkTexts = (entry) => 
  chunkNote(entry.notes).map((chunk) =>
  (entry.category === 'Reflection'
    ? chunk.text 
    : [entry.title, entry.category, chunk.heading, chunk.text]
    .filter(Boolean)
    .join('\n')
  ).slice(0, 8000)
)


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

const round = (vector) => vector.map((x) => Math.round(x * 1e5) / 1e5)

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

  //short notes dont need to be chunked because they are small 
  const needsChunks = entries.filter((e) => {
    const texts = chunkTexts(e)
    return texts.length > 1 && e.chunkKey !== JSON.stringify(texts)
  })

  for (const entry of needsChunks) {
    const texts = chunkTexts(entry)
    const vectors = []
    for (let i = 0; i < texts.length; i += 50) {
      vectors.push(...(await embed(texts.slice(i, i+50))))
    }
    entry.chunkVectors = vectors.map(round)
    entry.chunkKey = JSON.stringify(texts)
  }

  if (stale.length > 0 || needsChunks.length > 0) save(entries)

  const [questionVector] = await embed([question.slice(0, 8000)])

  return entries
    .map((entry) => {
      const chunks = chunkNote(entry.notes)
      const score = (vector) => cosineSimilarity(questionVector, vector)

      if (chunks.length <= 1) {
        return { entry, score: score(entry.embedding), text: entry.notes }
      }

      //keep the 2 best chunks in order of appearance 
      const ranked = chunks 
        .map((chunk, i) => ({ ...chunk, i, score: score(entry.chunkVectors[i]) }))
        .sort((a, b) => b.score - a.score)
      const text = ranked
        .slice(0, 2)
        .sort((a,b) => a.i -  b.i)
        .map((c) => (c.heading ? `## ${c.heading}\n${c.text}`: c.text))
        .join('\n\n')

      return { entry, score: ranked[0].score, text }
      })
      .sort((a,b) => b.score - a.score) 
      .slice(0, limit)
      .map(({ entry: { id, title, category }, text }) => ({
        id, 
        title, 
        category,
        notes: text, 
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