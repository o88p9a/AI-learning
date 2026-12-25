# AI Learning

Interactive lessons on how LLMs, RAG and agent harnesses work internally, for software engineers.
Built with TypeScript and React, and hosted on GitHub Pages.

The first lesson, **How attention works**, covers queries, keys and values, scoring, softmax, scaling, the
causal mask, multiple heads, the transformer layer and the KV cache, and ends with a quiz. Its
figures run real attention on a tiny hand-built model. Every concept opens with a TL;DR and a basic
example.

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

- `src/lib/attention.ts`: the attention maths, independent of React
- `src/lib/progress.ts`: saved progress and its storage backend
- `src/lessons/attention/`: the lesson, its toy model, figures and questions
- `src/trends/`: the industry trends page. After rereading its sources, update `CHECKED` in `data.ts`
- `src/components/Quiz.tsx`: the quiz, reusable by later lessons
- `docs/persistence.md`: the options compared for saving progress
