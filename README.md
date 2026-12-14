# Knowledge Garden

A place to save notes on books, people, movies and ideas, then ask questions about them.

## How it works

1. Notes are saved in your browser (localStorage).
2. Each new or edited note is turned into an embedding (`text-embedding-3-small`).
3. Your question is embedded too, and the 5 closest notes are found with cosine similarity.
4. Those notes are sent to `gpt-4.1-mini`, which answers using them.

## Test results

On 20 questions over 10 notes, the correct note ranked first 20 times with embedding search and 7 times with the earlier keyword matching. This is a small test with notes on fairly different topics.

## Run it locally

Create `frontend/.env.local` containing `OPENAI_API_KEY=your-key`, then:

```
cd frontend
npm install
npx vercel dev
```

## Built with

React, Vite, Vercel serverless functions and the OpenAI API. The `backend/` folder has a separate FastAPI and PostgreSQL version of the API, which the current frontend does not use.

## Next improvements

- Rate limiting on the API routes
- A larger test set with more similar notes