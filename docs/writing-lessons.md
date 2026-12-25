# Adding a lesson

Create a folder named after the lesson's id in `src/lessons/path.ts`. Nothing else has to be
registered: the app finds the folder anywhere under `src/lessons`, opens the lesson at `#/<id>`, and links it from the path.

```
src/lessons/<id>/          or src/lessons/<group>/<id>/
  meta.ts        section ids and titles, in reading order
  Lesson.tsx     the lesson, as the default export
  questions.ts   the quiz
  lesson.css     only if the lesson needs its own styles
```

To add a lesson that is not on the path yet, or to change its title or order, edit `path.ts`.

## meta.ts

```ts
import type { LessonMeta } from '../registry'

const meta: LessonMeta = {
  sections: [{ id: 'next-token', title: 'It predicts one token at a time' }],
}

export default meta
```

The quiz section is added for you. Section ids are stored in saved progress, so do not rename them
after release.

## Lesson.tsx

```tsx
import { FlowDiagram } from '../../components/FlowDiagram'
import { LessonPage, Section } from '../../components/lesson/LessonPage'
import { QUESTIONS } from './questions'

export default function WhatIsAnLlm() {
  return (
    <LessonPage
      id="what-is-an-llm"
      hero={<p>One or two sentences, then ideally one interactive figure.</p>}
      tldr="The whole lesson in a sentence or two."
      example="One basic example."
      questions={QUESTIONS}
    >
      <Section
        id="next-token"
        tldr="The idea in plain words."
        example="A small, concrete case."
        figures={<FlowDiagram title="…" steps={STEPS} />}
      >
        <p>A short explanation.</p>
      </Section>
    </LessonPage>
  )
}
```

Every section needs a TL;DR and an example. Add `wide` to give its figures the full width.

A question names the section to review after a wrong answer:

```ts
import type { LessonQuestion } from '../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'stable-id',
    prompt: 'A question that applies the idea?',
    options: [
      { text: 'One option', why: 'What is wrong with it.' },
      { text: 'Another', why: 'Why it is right.' },
    ],
    answer: 1,
    section: 'next-token',
  },
]
```

## Shared parts

| Component | Use |
| --- | --- |
| `FlowDiagram` | Any process, with an optional loop. Runs downwards on phones. |
| `SystemDiagram`, `DiagramVariants` | Diagrams with branches, frames and return paths, explained in steps. Drawn from data, 360 units wide. |
| `SequenceDiagram` | Who sends what to whom. Each message opens. |
| `CodeExample` | Code with language tabs and a copy button |
| `Video` | YouTube, loaded only when played |
| `.figure`, `.panels`, `.bars`, `.slider`, `.chip`, `.row` | Classes for your own figures |

## Diagrams that open

Every diagram should let the reader click a part to see more. All of it opens in one shared panel,
which fills the screen on phones. Topics can open further topics, and the browser's back button goes
up one level.

In a `FlowDiagram`, give a node `more`. It opens under the node's label, after its `detail`:

```tsx
{
  id: 'search',
  label: 'Search',
  detail: <p>Finds the closest passages.</p>,
  more: <FlowDiagram title="Inside the search" steps={SEARCH_STEPS} />,
}
```

In a `SystemDiagram` or `SequenceDiagram`, pass `topicFor`, a function from a box's `topic` (or its id)
to a topic. `src/lessons/agents/topics` shows a set of topics that open each other, with small
diagrams laid out by `Picture`.

In your own diagram, use `DrillButton`, or `useDrillDown` for SVG shapes and other elements
(`src/components/drill/DrillDown.tsx`):

```tsx
<DrillButton topic={{ title: 'Index', content: <IndexDetail /> }}>Index</DrillButton>

const openTopic = useDrillDown()
openTopic({ title: 'Index', content: <IndexDetail /> })
```

- Add the class `drillable` to an HTML part you make clickable yourself, so it shows the plus.
  `DrillButton` and `FlowDiagram` do this already.
- Content is fixed when it opens. If it needs to change, put the state inside your component.
- Go deeper only where there is something to say. Two or three levels is usually enough.
- Tests that click such a part need a `DrillDownProvider` around the component. The app has one.

## Phones

Check every figure at 360 px wide. Stack or turn a diagram instead of shrinking it, keep text at
14 px or more, and make controls at least 44 px tall. Put a wide table in a `.scroll` element so that
only the table scrolls.

`npm run check` renders every lesson and fails if a listed section is missing or has no TL;DR.

## Pages beside the lessons

The trends page and similar pages are listed in `src/pages/pages.ts`. Add an entry with an id, a
title, a summary and a lazy component, and it gets its address (`#/id`), a place in the menu and a
section on the home page.
