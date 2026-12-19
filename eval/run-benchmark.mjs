// Retrieval benchmark for Knowledge Garden.
// Compares 4 ways of finding the right note for a question:
//   1. substring   - what the app originally did (whole query must appear in a note)
//   2. bm25        - a proper keyword baseline
//   3. embeddings  - OpenAI text-embedding-3-small + cosine similarity
//   4. hybrid      - BM25 and embeddings combined with reciprocal rank fusion
//
// Run (from the eval folder):
//   node --env-file=../frontend/.env.local run-benchmark.mjs
// Keyword-only dry run, no API calls:
//   node run-benchmark.mjs --offline

import { readFile, writeFile } from 'node:fs/promises'

const MODEL = 'text-embedding-3-small'
const PRICE_PER_1M_TOKENS = 0.02 // USD. Check OpenAI's pricing page and update if it changed.
const OFFLINE = process.argv.includes('--offline')

const notes = JSON.parse(await readFile(new URL('./notes.json', import.meta.url)))
const questions = JSON.parse(await readFile(new URL('./questions.json', import.meta.url)))

// Same text the app embeds for each note (see entryText in frontend/src/search.js)
const noteText = (n) => `${n.title}\n${n.category}\n${n.notes}`


const STOP = new Set(
  'a an and are as at be but by for from has have how i if in into is it its of on or so that the their them then there these they this to was were what when where which who whose why will with you your'.split(
    ' '
  )
)
const stem = (t) => (t.length > 3 && t.endsWith('s') ? t.slice(0, -1) : t)
const tokenize = (text) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t && !STOP.has(t))
    .map(stem)

// ---------- search methods (each returns one score per note, higher = better) ----------

function substringScores(query) {
  const q = query.trim().toLowerCase()
  // matches keep their original list order, like the app's filter did
  return notes.map((n, i) =>
    n.title.toLowerCase().includes(q) || n.notes.toLowerCase().includes(q)
      ? notes.length - i
      : 0
  )
}

function buildBM25(texts, k1 = 1.5, b = 0.75) {
  const docs = texts.map(tokenize)
  const avgLen = docs.reduce((s, d) => s + d.length, 0) / docs.length
  const df = new Map()
  docs.forEach((d) => new Set(d).forEach((t) => df.set(t, (df.get(t) || 0) + 1)))
  const termCounts = docs.map((d) => {
    const m = new Map()
    d.forEach((t) => m.set(t, (m.get(t) || 0) + 1))
    return m
  })

  return (query) => {
    const q = new Set(tokenize(query))
    return docs.map((d, i) => {
      let score = 0
      for (const t of q) {
        const f = termCounts[i].get(t)
        if (!f) continue
        const n = df.get(t)
        const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5))
        score += (idf * (f * (k1 + 1))) / (f + k1 * (1 - b + (b * d.length) / avgLen))
      }
      return score
    })
  }
}

const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0) // OpenAI vectors are unit length

// Turns scores into ranks (1 = best). A score of 0 or less means "not retrieved".
function ranksFrom(scores) {
  const order = scores
    .map((s, i) => [s, i])
    .filter(([s]) => s > 0)
    .sort((a, b) => b[0] - a[0] || a[1] - b[1])
  const ranks = new Array(scores.length).fill(Infinity)
  order.forEach(([, i], pos) => (ranks[i] = pos + 1))
  return ranks
}

function hybridScores(rankListA, rankListB, k = 60) {
  return rankListA.map((ra, i) => {
    const rb = rankListB[i]
    return (ra === Infinity ? 0 : 1 / (k + ra)) + (rb === Infinity ? 0 : 1 / (k + rb))
  })
}

// ---------- OpenAI embeddings ----------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function embed(texts) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model: MODEL, input: texts }),
    })
    if (res.status === 429 || res.status >= 500) {
      await sleep(1000 * (attempt + 1))
      continue
    }
    if (!res.ok) throw new Error(`Embeddings request failed with status ${res.status}`)
    const data = await res.json()
    return { vectors: data.data.map((d) => d.embedding), tokens: data.usage.total_tokens }
  }
  throw new Error('Embeddings request kept failing (rate limit or server error)')
}

// ---------- run ----------

if (!OFFLINE && !process.env.OPENAI_API_KEY) {
  console.error('OPENAI_API_KEY is missing. Run with --env-file=../frontend/.env.local or use --offline.')
  process.exit(1)
}

const methods = OFFLINE
  ? ['substring', 'bm25']
  : ['substring', 'bm25', 'embeddings', 'hybrid']

const bm25 = buildBM25(notes.map(noteText))
const noteIndex = new Map(notes.map((n, i) => [n.id, i]))

let noteVectors = null
let indexTokens = 0
if (!OFFLINE) {
  const t0 = performance.now()
  const out = await embed(notes.map(noteText))
  noteVectors = out.vectors
  indexTokens = out.tokens
  console.log(`Embedded ${notes.length} notes in ${Math.round(performance.now() - t0)} ms (${indexTokens} tokens)`)
}

const results = [] // one row per question
let queryTokens = 0

for (const q of questions) {
  const target = noteIndex.get(q.answer)
  if (target === undefined) throw new Error(`Question ${q.id} points at unknown note ${q.answer}`)

  const row = { id: q.id, type: q.type, question: q.question, answer: q.answer, methods: {} }

  let t = performance.now()
  const subRanks = ranksFrom(substringScores(q.question))
  row.methods.substring = { rank: subRanks[target], ms: performance.now() - t }

  t = performance.now()
  const bm25Ranks = ranksFrom(bm25(q.question))
  const bm25Ms = performance.now() - t
  row.methods.bm25 = { rank: bm25Ranks[target], ms: bm25Ms }

  if (!OFFLINE) {
    t = performance.now()
    const { vectors, tokens } = await embed([q.question])
    queryTokens += tokens
    const embScores = noteVectors.map((v) => dot(v, vectors[0]))
    const embRanks = ranksFrom(embScores)
    const embMs = performance.now() - t
    row.methods.embeddings = { rank: embRanks[target], ms: embMs }

    t = performance.now()
    const hybRanks = ranksFrom(hybridScores(bm25Ranks, embRanks))
    // the two searches can run in parallel, so latency is the slower one plus fusion
    row.methods.hybrid = {
      rank: hybRanks[target],
      ms: Math.max(embMs, bm25Ms) + (performance.now() - t),
    }
    // what the top result was, for the failure report
    row.embeddingTop = notes[embRanks.indexOf(1)]?.title
  }

  const bm25Top = bm25Ranks.indexOf(1)
  row.bm25Top = bm25Top >= 0 ? notes[bm25Top].title : '(no match)'
  results.push(row)
}

// ---------- metrics ----------

const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length
const pct = (x) => `${(x * 100).toFixed(0)}%`
const p95 = (xs) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.ceil(xs.length * 0.95) - 1)]
const ms = (x) => (x < 1 ? x.toFixed(2) : x.toFixed(0))

function metrics(rows, method) {
  const ranks = rows.map((r) => r.methods[method].rank)
  const times = rows.map((r) => r.methods[method].ms)
  return {
    top1: mean(ranks.map((r) => (r === 1 ? 1 : 0))),
    top3: mean(ranks.map((r) => (r <= 3 ? 1 : 0))),
    mrr: mean(ranks.map((r) => (r === Infinity ? 0 : 1 / r))),
    meanMs: mean(times),
    p95Ms: p95(times),
  }
}

// How much of each question's wording also appears in its correct note.
// Low overlap = the question is a paraphrase, so keyword search has little to grab.
function overlap(row) {
  const q = [...new Set(tokenize(row.question))]
  const note = new Set(tokenize(noteText(notes[noteIndex.get(row.answer)])))
  return q.length ? q.filter((t) => note.has(t)).length / q.length : 0
}

const types = [...new Set(questions.map((q) => q.type))]
const lines = []
const log = (s = '') => {
  console.log(s)
  lines.push(s)
}

log(`# Retrieval benchmark`)
log()
log(`${notes.length} notes in ${new Set(notes.map((n) => n.category)).size} categories, ${questions.length} questions. Model: ${OFFLINE ? 'offline run (no embeddings)' : MODEL}.`)
log()
log(`## Overall`)
log()
log(`| Method | Top-1 | Top-3 | MRR | Mean latency (ms) | p95 latency (ms) |`)
log(`|---|---|---|---|---|---|`)
for (const m of methods) {
  const x = metrics(results, m)
  log(`| ${m} | ${pct(x.top1)} | ${pct(x.top3)} | ${x.mrr.toFixed(2)} | ${ms(x.meanMs)} | ${ms(x.p95Ms)} |`)
}

log()
log(`## Top-1 accuracy by question type`)
log()
log(`| Type | Questions | Avg word overlap with note | ${methods.join(' | ')} |`)
log(`|---|---|---|${methods.map(() => '---').join('|')}|`)
for (const type of types) {
  const rows = results.filter((r) => r.type === type)
  const cells = methods.map((m) => pct(metrics(rows, m).top1))
  log(`| ${type} | ${rows.length} | ${pct(mean(rows.map(overlap)))} | ${cells.join(' | ')} |`)
}

if (!OFFLINE) {
  const avgQueryTokens = queryTokens / questions.length
  const perThousand = ((avgQueryTokens * 1000) / 1e6) * PRICE_PER_1M_TOKENS
  const indexCost = (indexTokens / 1e6) * PRICE_PER_1M_TOKENS
  log()
  log(`## Cost`)
  log()
  log(`- Indexing ${notes.length} notes: ${indexTokens} tokens, about $${indexCost.toFixed(5)} (one time, re-done only for edited notes).`)
  log(`- Each search: about ${avgQueryTokens.toFixed(0)} tokens, about $${perThousand.toFixed(4)} per 1,000 searches at $${PRICE_PER_1M_TOKENS} per 1M tokens.`)
  log(`- Substring and BM25 searches cost nothing and run locally.`)
}

log()
log(`## Where each method missed top-1`)
for (const m of methods) {
  const misses = results.filter((r) => r.methods[m].rank !== 1)
  log()
  log(`### ${m} (${misses.length} misses)`)
  for (const r of misses) {
    const rank = r.methods[m].rank
    const found = rank === Infinity ? 'not found' : `rank ${rank}`
    const extra =
      m === 'embeddings' ? ` | top result: ${r.embeddingTop}` : m === 'bm25' ? ` | top result: ${r.bm25Top}` : ''
    log(`- [${r.type}] "${r.question}" -> expected ${notes[noteIndex.get(r.answer)].title}, ${found}${extra}`)
  }
}

await writeFile(new URL('./results.md', import.meta.url), lines.join('\n') + '\n')
await writeFile(new URL('./results.json', import.meta.url), JSON.stringify(results, null, 2))
console.log('\nWrote results.md and results.json')