## Knowledge Garden 

Live demo: https://knowledge-garden-app.vercel.app

It helps me keep track of my thoughts, kind of like a wikipedia for my brain. A work in progress, of course!



## If you wanna try it: 

- Click "load sample notes" - then ask one of the suggest questions or something else based on the notes 

- Open insights and click "try student reflections demo". its grouping together made-up student responses into different themes. 


## How it works 

a note becomes an embedding (the text becomes numbers with same meaning)
when asking a question, the app uses GPT-4.1-mini to find the 5 closest notes.
Insights uses the same embeddings for grouping notes and names them as well 

notes stay in your browser, no database or accounts just yet 


## Searching: How does it work?

I tested it with 60 notes (50 AI-generated, 10 of my own) and 70 questions 

| Method | Right note ranked first |
|---|---|
| Substring match (what I started with) | 4% |
| Keyword search (BM25) | 79% |
| Embeddings | 100% |
| Both combined | 84% |

these are small and easy tests so 100% isn't saying this is perfect but it works for this particular set of tests

the test details are in eval/results.md


## How I used AI in this project



## What needs to be improved  

-grouping isn't perfect and misses some thing. 
-the notes aren't backed up in any database 
-i want longer form notes, or rather articles like on wikipedia (possible even images)


## running this locally 

Create frontend/.env.local with 'OPENAI_API_KEY=your-key', then:

cd frontend
npm install
npx vercel dev

