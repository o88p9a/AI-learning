# AI Learning

Interactive lessons on how LLMs, RAG and agent harnesses work internally, for software engineers.
Built with TypeScript and React, and hosted on GitHub Pages.

The site has 29 lessons in five stages:

1. **Start here**: what an LLM, RAG and an agent are
2. **Inside language models**: tokens, embeddings, the transformer, attention, training, sampling, the context
   window, prompting, limits and fine-tuning. Many figures show real GPT-2 predictions, tokenizer output and word vectors
3. **Retrieval**: preparing documents, vector indexes, hybrid search, grounded answers, evaluation
4. **Building a knowledge base**: connecting sources, cleaning content, testing and upkeep
5. **Agents**: tools, MCP, context and memory, the harness, multi-agent systems, evals and safety

Beside them are:

- 60 interview questions with model answers. Learners answer aloud or in writing, then score themselves
- six system design exercises with live simulators
- a page on where the industry is going

Every concept opens with a TL;DR and a basic example. Diagrams play step by step, show data moving
through the system, and open into more detail when you select a part. Each one has a second tab that tells
it again with a real-world example.

Progress and scores are saved in the browser. Learners who want them on every device can create an
account with an email address and a password, which also records their study sessions.
[docs/accounts.md](docs/accounts.md) explains the free Supabase project behind it.

![The home page: a diagram follows one question from the user through the agent harness to the model, retrieval and tools](docs/screenshots/site-home.png)

## Develop

Needs Node 22.12 or newer.

```sh
npm install
npm run dev      # local server
npm run check    # type check, lint, tests and build
npm run e2e      # opens every page of the build in Chromium, on a desktop and a phone screen
```

The first `e2e` run needs the browser: `npx playwright install chromium`.

## Deploy

Every pull request runs the checks. Every push to `main` runs them again and publishes the build.

Set this up once: in **Settings > Pages**, set **Source** to **GitHub Actions**. On GitHub Free,
Pages works only for public repositories; a private one needs GitHub Pro.

If Pages was off during a push, the deploy job fails. Turn it on and re-run that job from the
**Actions** tab.

## Structure

- `src/lessons/path.ts`: the learning path, with every lesson in order
- `docs/writing-lessons.md`: how to add a lesson
- `src/components/shell/`: the header, course navigation, search and error page. `searchTerms.ts` holds the technical names people search for
- `src/components/diagrams/`: the diagrams: step player, moving data, system and sequence diagrams
- `src/components/lesson/`: the layout of a lesson and its sections
- `src/shell.css` and `src/styles.css`: the frame of the site, and the colours and parts that lessons share
- `e2e/`: the browser tests
- `src/lib/attention.ts`: the attention maths, independent of React
- `src/lib/progress.ts`: saved progress and its storage backend
- `src/lessons/attention/`: the lesson, its toy model, figures and questions
- `src/lessons/rag/`: the six RAG lessons. `examples/` holds the code they show, `engine/` the small search engine behind the figures
- `src/lessons/llm/`: the foundations lessons, one folder each, with shared figure parts in `ui.tsx`. The `.json` files hold real model output
- `src/lessons/knowledge/`: the four lessons on building a knowledge base. `engine/` holds the small knowledge base behind the figures, and `examples/` the code they show and run
- `src/pages/`: the home page and its system map, the list of lessons, the progress page, and `pages.ts`, the list of pages beside the lessons
- `src/trends/`: the industry trends page. After rereading its sources, update `CHECKED` in `data.ts`
- `src/lessons/attention/examples/`: the code shown in the lesson (TypeScript is tested in CI, Python is not)
- `src/exercises/`: the system design exercises. Each file in `content/` is one exercise with its simulator, and `samples/` holds the code it shows
- `src/interview/`: the interview questions. `list.ts` holds the questions, `answers/` their model answers, and `voice/` speech recognition and reading aloud, both done by the browser
- `src/account/`: optional accounts. `account.ts` decides whose progress is on screen, `sync.ts` keeps the browser and the account the same, `study.ts` records study sessions, and `supabase.ts` is the only file that knows the service
- `supabase/migrations/`: the database tables and their access rules, tested in `src/account/schema.test.ts`
- `supabase/templates/`: the email about a forgotten password, to paste into Supabase
- `public/privacy.html`: what is saved and where. Keep it true when that changes
- `src/components/Quiz.tsx`: the quiz, reusable by later lessons
- `docs/persistence.md`: how progress is saved, and the options compared
- `docs/accounts.md`: how to switch on accounts, and how they work
