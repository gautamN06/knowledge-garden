# Knowledge Garden

The live demo: https://knowledge-garden-app.vercel.app

A place to save notes on books, people, movies and ideas, then ask questions about them.


## Retrieval eval

I benchmarked how well each search method finds the right note for a question. The test set has 60 notes (50 AI-generated in 10 clusters of similar topics and 10 I wrote myself) and 70 questions: exact-term, paraphrased, and detail questions, plus 20 holdout questions I wrote about my own notes (10 that name the note and 10 that don't). The script is in `eval/`, and `eval/results.md` lists every miss.

| Method | Top-1 | Top-3 | Mean latency |
|---|---|---|---|
| Substring match (the app's original search) | 4% | 4% | <1 ms |
| BM25 keyword search | 79% | 84% | <1 ms |
| Embeddings (`text-embedding-3-small`) | 100% | 100% | 214 ms |
| BM25 + embeddings (rank fusion) | 84% | 94% | 214 ms |

Top-1 accuracy by question type:

| Question type | Word overlap with note | BM25 | Embeddings |
|---|---|---|---|
| Paraphrased (29) | 25% | 62% | 100% |
| Exact terms (10) | 100% | 100% | 100% |
| Detail (11) | 44% | 82% | 100% |
| My questions, with title (10) | 61% | 80% | 100% |
| My questions, no title (10) | 60% | 100% | 100% |

What I learned:
- On paraphrased questions, embeddings were right 29 of 29 times and BM25 62% of the time.
- Keyword search broke on small differences like "GTA 6" vs the note title "GTA6". Embeddings didn't.
- BM25 did as well as embeddings on the questions I wrote myself, because I reuse the same words I wrote in the note (about 60% overlap). Embeddings clearly win only when the wording changes.
- Combining BM25 with embeddings did worse than embeddings alone here, because weak keyword rankings pulled good semantic matches down.
- Embedding search adds roughly 0.2 seconds per search and costs about $0.0003 per 1,000 searches.

Limits: the test is small (60 notes, 70 questions) and most notes are short. Embeddings missed nothing, so the test can't show how much better they would be on harder data, and no misses in 70 questions is consistent with an error rate of up to about 4%. A harder test would need many more, closer-related notes and questions with no right answer.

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

- Sync notes across devices with a database 
- A larger test set with more similar notes