# AI Learning

Interactive lessons on how LLMs, RAG and agent harnesses work internally, for software engineers.
Built with TypeScript and React, and hosted on GitHub Pages.

Ten lessons teach **LLM foundations** from zero: what an LLM is, tokens, embeddings, the transformer, training,
sampling, the context window, prompting, limits and fine-tuning. Many of their figures show real GPT-2
predictions, tokenizer output and word vectors.

Four lessons teach **building a knowledge base** that an assistant answers from: planning, connecting sources,
cleaning and structuring content, and testing and upkeep.

The lesson **How attention works**, covers queries, keys and values, scoring, word position,
softmax, scaling, the causal mask, multiple heads, the transformer layer and the KV cache, and ends with a quiz. Its
figures run real attention on a tiny hand-built model. Every concept opens with a TL;DR and a basic
example. Along the way there are interactive diagrams, code in TypeScript and Python, and videos.

![The attention lesson: arcs run from the word “overloaded” back to the words it attends to, most strongly “server”](docs/screenshots/lesson-opening.png)

## Develop

Needs Node 22.12 or newer.

```sh
npm install
npm run dev      # local server
npm run check    # type check, lint, tests and build
```

## Deploy

Every pull request runs the checks. Every push to `main` runs them again and publishes the build.

Set this up once: in **Settings > Pages**, set **Source** to **GitHub Actions**. On GitHub Free,
Pages works only for public repositories; a private one needs GitHub Pro.

If Pages was off during a push, the deploy job fails. Turn it on and re-run that job from the
**Actions** tab.

## Structure

- `src/lessons/path.ts`: the learning path, with every lesson in order
- `docs/writing-lessons.md`: how to add a lesson
- `src/lib/attention.ts`: the attention maths, independent of React
- `src/lib/progress.ts`: saved progress and its storage backend
- `src/lessons/attention/`: the lesson, its toy model, figures and questions
- `src/lessons/rag/`: the six RAG lessons. `examples/` holds the code they show, `engine/` the small search engine behind the figures
- `src/lessons/llm/`: the foundations lessons, one folder each, with shared figure parts in `ui.tsx`. The `.json` files hold real model output
- `src/lessons/knowledge/`: the four lessons on building a knowledge base. `engine/` holds the small knowledge base behind the figures, and `examples/` the code they show and run
- `src/pages/`: the home page, its system map, and `pages.ts`, the list of pages beside the lessons
- `src/trends/`: the industry trends page. After rereading its sources, update `CHECKED` in `data.ts`
- `src/lessons/attention/examples/`: the code shown in the lesson (TypeScript is tested in CI, Python is not)
- `src/exercises/`: the system design exercises. Each file in `content/` is one exercise with its simulator, and `samples/` holds the code it shows
- `src/components/Quiz.tsx`: the quiz, reusable by later lessons
- `docs/persistence.md`: the options compared for saving progress
