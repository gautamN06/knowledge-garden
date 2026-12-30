import { useEffect, useMemo, useState } from 'react'
import { embedMissing } from './search'
import { groupNotes } from './grouping'

const NAMES_KEY = 'knowledge-garden-theme-names'

export function loadNames() {
  try {
    return JSON.parse(localStorage.getItem(NAMES_KEY) || '{}')
  } catch {
    return {}
  }
}

function saveNames(names) {
  try {
    localStorage.setItem(NAMES_KEY, JSON.stringify(names))
  } catch {
    // saving names is optional
  }
}

// Identifies a group by its notes, so a name is reused only for the same notes
export const groupKey = (group) =>
  group
    .map((entry) => `${entry.id}:${(entry.embeddedText || '').length}`)
    .sort()
    .join('|')
  
const LEVELS = [
  { label: 'Broad', value: 0.24 },
  { label: 'Balanced', value: 0.3 },
  { label: 'Tight', value: 0.36 },
]

export default function Insights({ getEntries, saveEntries }) {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tightness, setTightness] = useState(0.3)
  const [names, setNames] = useState(loadNames)
  const [naming, setNaming] = useState(false)
  const [nameError, setNameError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        await embedMissing(getEntries, saveEntries)
      } catch {
        setError('Some notes could not be analyzed, so they may be missing below.')
      }

      if (!cancelled) {
        setEntries(getEntries())
        setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [getEntries, saveEntries])

  const { groups, standalone } = useMemo(() => {
    const all = groupNotes(entries, tightness)
    return {
      groups: all.filter((group) => group.length > 1),
      standalone: all.filter((group) => group.length === 1).map((group) => group[0]),
    }
  }, [entries, tightness])

  const analyzedCount = groups.reduce((sum, g) => sum + g.length, 0) + standalone.length
  const unnamed = groups.filter((group) => !names[groupKey(group)])

  async function nameThemes() {
    const todo = unnamed.slice(0, 12)
    if (todo.length === 0 || naming) return

    setNaming(true)
    setNameError('')

    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groups: todo.map((group) =>
            group.slice(0, 15).map((entry) => ({
              title: entry.title,
              category: entry.category,
              notes: entry.notes.slice(0, 600),
            }))
          ),
        }),
      })

      if (response.status === 429) {
        throw new Error("You're asking a lot of questions. Give it a minute and try again.")
      }
      if (!response.ok) {
        throw new Error('Could not name the themes. Please try again.')
      }

      const data = await response.json()
      if (!Array.isArray(data.themes) || data.themes.length !== todo.length) {
        throw new Error('Could not name the themes. Please try again.')
      }

      const updated = { ...names }
      todo.forEach((group, i) => {
        updated[groupKey(group)] = data.themes[i]
      })
      setNames(updated)
      saveNames(updated)
    } catch (err) {
      setNameError(err.message || 'Something went wrong.')
    } finally {
      setNaming(false)
    }
  }

  return (
    <section>
      <header className="page-header">
        <div>
          <p className="eyebrow">WHAT YOUR GARDEN IS ABOUT</p>
          <h1>Insights</h1>
          <p className="page-subtitle">
            Your notes, grouped by what they have in common.
          </p>
        </div>
      </header>

      {loading ? (
        <p className="empty-state">Reading your garden...</p>
      ) : analyzedCount < 2 ? (
        <div className="empty-state">
          <div className="empty-icon">🧭</div>
          <h2>Not enough notes yet</h2>
          <p>Add a few notes in My Garden, then come back to see how they group.</p>
        </div>
      ) : (
        <>
          {error && <p className="error-message">{error}</p>}

          <div className="insight-controls">
            <div className="level-picker" role="group" aria-label="How tightly to group notes">
              <span className="level-label">Themes:</span>
              {LEVELS.map((level) => (
                <button
                  key={level.label}
                  type="button"
                  className={tightness === level.value ? 'primary-button' : 'secondary-button'}
                  onClick={() => setTightness(level.value)}
                >
                  {level.label}
                </button>
              ))}
              <span className="level-hint">Broad = fewer, bigger themes. Tight = more, smaller ones.</span>
            </div>

            <p className="insight-summary">
              {analyzedCount} notes in {groups.length}{' '}
              {groups.length === 1 ? 'theme' : 'themes'}, {standalone.length} on their own
            </p>

            {unnamed.length > 0 && (
              <button className="primary-button" onClick={nameThemes} disabled={naming}>
                {naming
                  ? 'Naming themes...'
                  : `Name ${Math.min(unnamed.length, 12)} ${unnamed.length === 1 ? 'theme' : 'themes'}`}
              </button>
            )}
          </div>

          {nameError && <p className="error-message">{nameError}</p>}

          <div className="entries-grid">
            {groups.map((group, index) => {
              const theme = names[groupKey(group)]
              return (
                <article className="entry-card" key={group[0].id}>
                  <span className="category-tag">{group.length} notes</span>
                  <h2>{theme ? theme.name : `Theme ${index + 1}`}</h2>
                  {theme && <p className="theme-summary">{theme.summary}</p>}
                  <ul className="group-notes">
  {group.map((entry) => (
    <li key={entry.id}>
      {entry.category === 'Reflection' ? (
        `“${entry.notes}”`
      ) : (
        <>
          {entry.title}{' '}
          <span className="group-category">{entry.category}</span>
        </>
      )}
    </li>
  ))}
</ul>
                </article>
              )
            })}
          </div>

          {standalone.length > 0 && (
            <div className="standalone">
              <h2>On their own</h2>
              <p className="page-subtitle">
                These notes don't closely match any others yet:{' '}
                {standalone.map((entry) =>
                   entry.category === 'Reflection' ? `“${entry.notes}”` : entry.title
                   ).join(', ')}
              </p>
            </div>
          )}
        </>
      )}
    </section>
  )
}
