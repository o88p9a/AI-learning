# Adding a lesson

Create a folder named after the lesson's id in `src/lessons/path.ts`. Nothing else has to be
registered: the app finds the folder anywhere under `src/lessons`, opens the lesson at `#/<id>`, and links it from the path.

```
src/lessons/<id>/          or src/lessons/<group>/<id>/
  meta.ts        section ids and titles, in reading order
  Lesson.tsx     the lesson, as the default export
  questions.ts   the quiz
  cases.ts       a real-world example for each diagram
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
import { CASES } from './cases'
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
        figures={<FlowDiagram title="…" example={CASES.nextToken} steps={STEPS} />}
      >
        <p>A short explanation.</p>
      </Section>
    </LessonPage>
  )
}
```

Every section needs a TL;DR and an example. Figures use the full width of the page, below the text.

Search finds sections by title. If a section explains something under a plainer name than people know
it by, add that name to `src/components/shell/searchTerms.ts`.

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
| `DiagramFigure` | The frame for a figure with its own drawing: title, tabs, and the example as a flow. |
| `CodeExample` | Code with language tabs and a copy button |
| `Video` | YouTube, loaded only when played |
| `.panels`, `.bars`, `.slider`, `.chip`, `.row` | Classes for your own figures |

## A real-world example for every diagram

Every diagram has two tabs: “How it works” and “Real-world example”. The second one tells the same
diagram with one concrete case, so each diagram component requires an `example`:

```ts
import { cases } from '../../components/diagrams/realCase'

export const CASES = cases({
  toolCall: {
    who: 'A gardener asks about the weather',
    story: 'A landscaping company’s assistant plans the day. “Can we lay the turf on Thursday?”',
    steps: [
      ['It wants the forecast', '“Thursday” has become a date.', '{ "day": "2026-05-14" }'],
      ['Three values are enough', 'Rain, wind and temperature. The rest stays in the code.'],
    ],
    names: { api: 'Weather API' },
    arrows: { 4: 'GET /forecast' },
  },
})
```

- In a diagram with steps, the case has exactly as many: title, text, and optionally what really
  travels. Boxes that stand side by side in a `FlowDiagram` count one by one. A different number stops the
  page during development, and fails the tests.
- `names` gives boxes, lanes and frames new labels, and `arrows` does the same for arrows. In a sequence
  diagram, arrows are counted from 1. Change every label that would contradict the case.
- A figure with its own drawing goes into `DiagramFigure`. Its case is a flow of three to five steps.
- Cases are invented, and the page says so. Make them plausible, check the arithmetic, and use
  everyday places such as a bakery or a clinic instead of a second software example.

A design exercise has one `walk` for its board: a real request with a stop at every part. The page
shows only the stops at parts that the learner has placed.

## Diagrams that explain themselves

`FlowDiagram`, `SystemDiagram` and `SequenceDiagram` have a play button and show one step at a time.
Dots travel along the arrows of the current step, in the order in which `on` lists them. Arrows that
split from one box or meet in one box are used at the same time.

A step can carry more than its text. Give what helps, and leave out what would be a guess:

```tsx
{
  title: 'The model asks for a tool',
  text: 'It cannot run anything. It writes a request.',
  on: ['model', 'request', 'code'],
  code: '{ "name": "get_order" }',      // what really travels
  facts: {
    in: 'The whole conversation',        // Goes in
    out: 'A tool name and its input',    // Comes out
    cost: 'One model call',              // Costs
    risk: 'it invents an order number',  // Goes wrong when
  },
}
```

For steps in your own figure, `usePlayer` holds the position and the timer, and `Stepper` draws the
controls. Motion stops after a few rounds, waits while the diagram is off screen, and is off for readers
who ask their system for less of it. Keep to that in your own figures.

## Styles

The whole site is one stylesheet, so a class in one lesson's CSS file reaches every page. Give a class
a name that no other file uses, starting with the lesson's name if it is a common word. A test fails when two
files define the same class.

Write colours as `light-dark(…)` or use the variables in `styles.css`, which cover both themes.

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
  more: <FlowDiagram title="Inside the search" example={CASES.search} steps={SEARCH_STEPS} />,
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
`npm run e2e` opens every page in a real browser and fails if one is wider than the screen or logs an error.

## Pages beside the lessons

The trends page and similar pages are listed in `src/pages/pages.ts`. Add an entry with an id, a
title, a summary and a lazy component, and it gets its address (`#/id`), a place in the
navigation and in search.
