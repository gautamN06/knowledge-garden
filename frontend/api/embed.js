//convering text into embeddings, runs on server
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { texts } = req.body || {}
  const valid =
    Array.isArray(texts) &&
    texts.length > 0 &&
    texts.length <= 50 &&
    texts.every((t) => typeof t === 'string' && t.length > 0 && t.length <= 8000)

  if (!valid) {
    return res.status(400).json({ error: 'Send 1-50 texts of up to 8000 characters.' })
  }

  console.log('Key ends in:', process.env.OPENAI_API_KEY?.slice(-4))

  try {
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model: 'text-embedding-3-small', input: texts }),
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('OpenAI embeddings error:', data)
      return res.status(502).json({ error: 'Could not create embeddings.' })
    }

    return res.status(200).json({ embeddings: data.data.map((d) => d.embedding) })
  } catch (error) {
    console.error('Embed API error:', error)
    return res.status(500).json({ error: 'Something went wrong while searching.' })
  }
}