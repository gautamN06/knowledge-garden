# Retrieval benchmark

60 notes in 6 categories, 70 questions. Model: text-embedding-3-small.

## Overall

| Method | Top-1 | Top-3 | MRR | Mean latency (ms) | p95 latency (ms) |
|---|---|---|---|---|---|
| substring | 4% | 4% | 0.04 | 0.07 | 0.11 |
| bm25 | 79% | 84% | 0.83 | 0.13 | 0.20 |
| embeddings | 100% | 100% | 1.00 | 214 | 455 |
| hybrid | 84% | 94% | 0.90 | 214 | 455 |

## Top-1 accuracy by question type

| Type | Questions | Avg word overlap with note | substring | bm25 | embeddings | hybrid |
|---|---|---|---|---|---|---|
| gist | 29 | 25% | 0% | 62% | 100% | 72% |
| keyword | 10 | 100% | 30% | 100% | 100% | 100% |
| detail | 11 | 44% | 0% | 82% | 100% | 91% |
| holdout | 10 | 61% | 0% | 80% | 100% | 80% |
| holdout-no-title | 10 | 60% | 0% | 100% | 100% | 100% |

## Cost

- Indexing 60 notes: 2812 tokens, about $0.00006 (one time, re-done only for edited notes).
- Each search: about 14 tokens, about $0.0003 per 1,000 searches at $0.02 per 1M tokens.
- Substring and BM25 searches cost nothing and run locally.

## Where each method missed top-1

### substring (67 misses)
- [gist] "Which story has a government that edits the past and strips down language so dissent can't even be voiced?" -> expected 1984, not found
- [gist] "Which book shows a society pacified by happiness drugs and a rigid class system instead of threats?" -> expected Brave New World, not found
- [keyword] "Guy Montag firemen" -> expected Fahrenheit 451, not found
- [gist] "Which novel is narrated by a woman under a religious dictatorship that treats fertile women as breeders?" -> expected The Handmaid's Tale, not found
- [detail] "What is the spaceship called that the narrator builds in the dystopia where citizens go by numbers?" -> expected We, not found
- [detail] "Where was the emperor when he wrote his private journal of Stoic advice?" -> expected Marcus Aurelius, not found
- [gist] "Which adviser to a Roman ruler wrote letters saying we squander our time rather than lacking it?" -> expected Seneca, not found
- [gist] "Which teacher, once enslaved, divided the world into what we control and what we don't?" -> expected Epictetus, not found
- [gist] "Who believed the best life is calm and free of pain, and that dreading death makes no sense?" -> expected Epicurus, not found
- [gist] "Which thinker supposedly lived in a barrel and told a conqueror to move out of his light?" -> expected Diogenes, not found
- [gist] "Who wrote a procedure for a never-finished mechanical computer and realized such machines could handle more than arithmetic?" -> expected Ada Lovelace, not found
- [keyword] "Turing Enigma Bletchley" -> expected Alan Turing, not found
- [gist] "Which woman pushed for English-like programming and is linked to calling glitches bugs?" -> expected Grace Hopper, not found
- [gist] "Who showed how to measure information and how far a message can be squeezed when sent over a noisy line?" -> expected Claude Shannon, not found
- [detail] "Which alarm number almost derailed the first moon landing descent?" -> expected Margaret Hamilton, not found
- [detail] "What is the extraterrestrial language called that the language expert studies?" -> expected Arrival, not found
- [gist] "In which film does a detective use an empathy-measuring interview to spot artificial people?" -> expected Blade Runner, not found
- [detail] "How many Earth years pass per hour on the planet near the black hole?" -> expected Interstellar, not found
- [gist] "Which movie has a visiting coder evaluating a humanoid robot for genuine awareness?" -> expected Ex Machina, not found
- [gist] "Which story is about a man who fakes being a genetically engineered person to reach space?" -> expected Gattaca, not found
- [keyword] "Yubaba bathhouse" -> expected Spirited Away, not found
- [detail] "What is the iron-producing settlement called in the film with the wolf-raised girl?" -> expected Princess Mononoke, not found
- [gist] "Which gentle animated film follows two girls and a large furry creature while their mother is ill?" -> expected My Neighbor Totoro, not found
- [gist] "Which animated film follows a brother and little sister trying to survive as a war in the Pacific ends?" -> expected Grave of the Fireflies, not found
- [detail] "Which fire creature powers the wizard's walking home?" -> expected Howl's Moving Castle, not found
- [gist] "What study technique schedules reviews at longer and longer gaps to beat last-minute memorizing?" -> expected Spaced repetition, not found
- [gist] "Why is pulling an answer out of your head stronger than looking over your notes again?" -> expected Active recall, not found
- [gist] "Which study approach shuffles different problem types together even though it feels less efficient?" -> expected Interleaving, not found
- [gist] "Whose experiments with meaningless letter strings showed how quickly we lose newly learned material?" -> expected Forgetting curve, not found
- [gist] "Which method finds the holes in your understanding by teaching the topic in simple words?" -> expected Feynman technique, not found
- [gist] "Why does picking one option really cost you the next best thing you could have done?" -> expected Opportunity cost, not found
- [gist] "Why shouldn't money you've already spent and can't recover affect whether you keep going with a failing project?" -> expected Sunk cost fallacy, not found
- [gist] "Why does it make sense for a nation that's better at everything to still trade with a weaker one?" -> expected Comparative advantage, not found
- [gist] "Why does a shared meadow or fishing ground tend to get overexploited when nobody owns it?" -> expected Tragedy of the commons, not found
- [gist] "Why do social platforms and telecom services get harder to challenge as their user base grows?" -> expected Network effects, not found
- [detail] "What happens if a self-referencing routine has no stopping condition?" -> expected Recursion, not found
- [keyword] "Big-O binary search" -> expected Big-O notation, not found
- [keyword] "hash function collisions" -> expected Hash tables, not found
- [detail] "Which programming language avoids automatic memory cleanup by checking ownership at compile time?" -> expected Garbage collection, not found
- [gist] "What bug appears when the outcome of concurrent operations depends on who finishes first?" -> expected Race conditions, not found
- [detail] "What feature in the mountain-climbing platformer lets players change how hard it is?" -> expected Celeste, not found
- [keyword] "Pelican Town farm" -> expected Stardew Valley, not found
- [gist] "Which series is about a teacher who turns to illegal drug manufacturing after a terminal illness?" -> expected Breaking Bad, not found
- [gist] "Which series examines a city's institutions, from the docks to the newsroom, through a long crime saga?" -> expected The Wire, not found
- [detail] "Who tries to contain the reactor catastrophe in the HBO series?" -> expected Chernobyl, not found
- [gist] "Which show has standalone stories about technology gone wrong, including a surprisingly hopeful one?" -> expected Black Mirror, not found
- [keyword] "Lumon innie" -> expected Severance, not found
- [holdout] "What prediction did I make about the next events in Crime and Punishment?" -> expected Crime and Punishment, not found
- [holdout] "What about Sword of Kaigen made me like it so much?" -> expected The Sword of Kaigen, not found
- [holdout] "What was the thing that hooked me into Project Hail Mary?" -> expected Project Hail Mary, not found
- [holdout] "What is a criticism I have of Breaking Bad?" -> expected Breaking Bad, not found
- [holdout] "Who is my favorite Naruto character?" -> expected Naruto, not found
- [holdout] "Who is my favorite One Piece character and what particularly did I like about this character?" -> expected One Piece, not found
- [holdout] "What do I like about Rocket League the most?" -> expected Rocket League, not found
- [holdout] "How do I feel about the gameplay of GTA 6?" -> expected GTA6, not found
- [holdout] "Who are my favorite characters from Red Dead Redemption 2?" -> expected Red Dead Redemption 2, not found
- [holdout] "What is the story of Zindagi Na Milegi Dobara about?" -> expected Zindagi Na Milegi Dobara, not found
- [holdout-no-title] "In which book am I guessing that there will be a crime related to an in-law?" -> expected Crime and Punishment, not found
- [holdout-no-title] "What book had an amazing main character and felt like an anime to me?" -> expected The Sword of Kaigen, not found
- [holdout-no-title] "Which book surprised me with its ending?" -> expected Project Hail Mary, not found
- [holdout-no-title] "Which popular show was I enjoying at first but find repetitive later?" -> expected Breaking Bad, not found
- [holdout-no-title] "What show from my childhood shaped what I like to watch now?" -> expected Naruto, not found
- [holdout-no-title] "Which series has a favorite character of mine because of her sad backstory?" -> expected One Piece, not found
- [holdout-no-title] "Which car game about playing a sport did I love playing with friends?" -> expected Rocket League, not found
- [holdout-no-title] "Which game showcased an amazing indepth world despite its lakcluster story?" -> expected GTA6, not found
- [holdout-no-title] "What was my favorite game that I played in January and why?" -> expected Red Dead Redemption 2, not found
- [holdout-no-title] "Why did I like the movie about three friends in different parts of their lives?" -> expected Zindagi Na Milegi Dobara, not found

### bm25 (15 misses)
- [gist] "Which story has a government that edits the past and strips down language so dissent can't even be voiced?" -> expected 1984, not found | top result: Sunk cost fallacy
- [gist] "Which book shows a society pacified by happiness drugs and a rigid class system instead of threats?" -> expected Brave New World, rank 5 | top result: Black Mirror
- [gist] "Which teacher, once enslaved, divided the world into what we control and what we don't?" -> expected Epictetus, rank 6 | top result: Grave of the Fireflies
- [gist] "Which thinker supposedly lived in a barrel and told a conqueror to move out of his light?" -> expected Diogenes, rank 5 | top result: Seneca
- [detail] "What is the extraterrestrial language called that the language expert studies?" -> expected Arrival, rank 4 | top result: We
- [gist] "In which film does a detective use an empathy-measuring interview to spot artificial people?" -> expected Blade Runner, rank 5 | top result: Disco Elysium
- [gist] "Which movie has a visiting coder evaluating a humanoid robot for genuine awareness?" -> expected Ex Machina, rank 2 | top result: Zindagi Na Milegi Dobara
- [gist] "What study technique schedules reviews at longer and longer gaps to beat last-minute memorizing?" -> expected Spaced repetition, rank 2 | top result: Feynman technique
- [gist] "Whose experiments with meaningless letter strings showed how quickly we lose newly learned material?" -> expected Forgetting curve, rank 5 | top result: We
- [gist] "Why shouldn't money you've already spent and can't recover affect whether you keep going with a failing project?" -> expected Sunk cost fallacy, rank 3 | top result: Opportunity cost
- [gist] "Why does a shared meadow or fishing ground tend to get overexploited when nobody owns it?" -> expected Tragedy of the commons, not found | top result: Race conditions
- [gist] "Why do social platforms and telecom services get harder to challenge as their user base grows?" -> expected Network effects, rank 9 | top result: Big-O notation
- [detail] "What happens if a self-referencing routine has no stopping condition?" -> expected Recursion, not found | top result: Race conditions
- [holdout] "What is a criticism I have of Breaking Bad?" -> expected Breaking Bad, rank 2 | top result: Breaking Bad
- [holdout] "How do I feel about the gameplay of GTA 6?" -> expected GTA6, not found | top result: Interleaving

### embeddings (0 misses)

### hybrid (11 misses)
- [gist] "Which story has a government that edits the past and strips down language so dissent can't even be voiced?" -> expected 1984, rank 18
- [gist] "Which book shows a society pacified by happiness drugs and a rigid class system instead of threats?" -> expected Brave New World, rank 2
- [gist] "Which teacher, once enslaved, divided the world into what we control and what we don't?" -> expected Epictetus, rank 3
- [gist] "Which thinker supposedly lived in a barrel and told a conqueror to move out of his light?" -> expected Diogenes, rank 2
- [gist] "In which film does a detective use an empathy-measuring interview to spot artificial people?" -> expected Blade Runner, rank 2
- [gist] "Why shouldn't money you've already spent and can't recover affect whether you keep going with a failing project?" -> expected Sunk cost fallacy, rank 2
- [gist] "Why does a shared meadow or fishing ground tend to get overexploited when nobody owns it?" -> expected Tragedy of the commons, rank 6
- [gist] "Why do social platforms and telecom services get harder to challenge as their user base grows?" -> expected Network effects, rank 2
- [detail] "What happens if a self-referencing routine has no stopping condition?" -> expected Recursion, rank 9
- [holdout] "What is a criticism I have of Breaking Bad?" -> expected Breaking Bad, rank 2
- [holdout] "How do I feel about the gameplay of GTA 6?" -> expected GTA6, rank 15
