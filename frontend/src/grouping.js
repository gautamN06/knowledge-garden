import { cosineSimilarity } from './search'

// Groups notes by meaning. Every note starts alone, then the two most similar
// groups are merged again and again until no two groups are at least
// `minSimilarity` alike. Group-to-group similarity is the average over all
// pairs of notes 
export function groupNotes(entries, minSimilarity = 0.35) {
  const items = entries.filter((entry) => entry.embedding)

  // compare every pair of notes once and remember the result
  const sim = items.map(() => new Array(items.length).fill(0))
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const score = cosineSimilarity(items[i].embedding, items[j].embedding)
      sim[i][j] = score
      sim[j][i] = score
    }
  }

  // each group is a list of positions in `items`
  let groups = items.map((_, i) => [i])

  const groupSimilarity = (a, b) => {
    let total = 0
    for (const i of a) for (const j of b) total += sim[i][j]
    return total / (a.length * b.length)
  }

  while (groups.length > 1) {
    let best = { score: -Infinity, a: 0, b: 1 }

    for (let a = 0; a < groups.length; a++) {
      for (let b = a + 1; b < groups.length; b++) {
        const score = groupSimilarity(groups[a], groups[b])
        if (score > best.score) best = { score, a, b }
      }
    }

    if (best.score < minSimilarity) break

    groups[best.a] = [...groups[best.a], ...groups[best.b]]
    groups.splice(best.b, 1)
  }

  return groups
    .map((group) => group.map((i) => items[i]))
    .sort((x, y) => y.length - x.length)
}