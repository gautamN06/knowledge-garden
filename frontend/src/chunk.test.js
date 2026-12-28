import { test, expect } from 'vitest'
import { chunkNote } from './chunk.js'

test('a short note stays as one chunk', () => {
    const chunks = chunkNote('I like tacos.')

    expect(chunks).toEqual([{ heading: '', text: 'I like tacos.'}])
})

test('splits a note at headings', () => {
    const chunks = chunkNote('# Food\nI like tacos.\n\n# Movies\nI like Up.')

    expect(chunks).toEqual([
        { heading: 'Food', text: 'I like tacos.' },
        { heading: 'Movies', text: 'I like Up.' },
    ])
})

test('splits one giant paragraph', () => {
    const chunks = chunkNote('a'.repeat(5000))

    expect(chunks.length).toBe(4)
})