import { CASES } from './cases/context'
import type { Topic } from '.'
import { Picture } from './Picture'

export const CONTEXT: Record<string, Topic> = {
  window: {
    title: 'The context window',
    content: () => (
      <>
        <p>
          Everything the model can see at once, measured in tokens. A token is about three quarters
          of an English word. What is not in the window does not exist for the model.
        </p>
        <p>
          Two problems come up as it fills. Each call costs more, because you pay for the whole
          window every time. And the model starts to overlook things.
        </p>
        <Picture
          title="What competes for space"
          example={CASES.space}
          rows={[
            [['Instructions', 'code', 'system-prompt']],
            [['Tool definitions', 'code', 'tool-definition']],
            [['Conversation', 'person', 'conversation']],
            [['Tool results', 'world', 'tool-result']],
            [['Room for the reply', 'data', 'free-space']],
          ]}
        />
      </>
    ),
  },
  'context-rot': {
    title: 'Why a full window hurts',
    content: () => (
      <>
        <p>
          A model has to weigh every token against every other one. The more text there is, the
          weaker the pull of the one sentence that matters. This is often called context rot.
        </p>
        <p>
          It gets worse when the text is full of things that look similar to the answer, for example
          five versions of the same rule. The cure is less text, not a louder prompt.
        </p>
        <Picture
          title="The same question, twice"
          example={CASES.rot}
          rows={[
            [
              ['30,000 tokens\nof handbook', 'data', 'documents'],
              ['Three matching\npassages', 'data', 'tool-result'],
            ],
            [
              ['Overlooks\nthe rule', 'model', 'model'],
              ['Finds\nthe rule', 'model', 'model'],
            ],
          ]}
        />
      </>
    ),
  },
  'fit-context': {
    title: 'Fit everything into the window',
    content: () => (
      <>
        <p>
          Before each call, your code counts the tokens. If the window is getting full, it first
          removes what can be fetched again, and summarises only when that is not enough.
        </p>
        <Picture
          title="From cheap to costly"
          example={CASES.cheap}
          rows={[
            [['Keep results short', 'code', 'tool-result']],
            [['Clear old results', 'code', 'clearing']],
            [['Summarise', 'model', 'compaction']],
            [['Start a new session', 'code', 'work-session']],
          ]}
        />
        <p>Each step further down loses more information, so go only as far as you need.</p>
      </>
    ),
  },
  clearing: {
    title: 'Clear old tool results',
    content: () => (
      <>
        <p>
          A file the agent read 30 turns ago has done its job. Replace the text with a short note.
          If the model needs the file again, it can read it again.
        </p>
        <pre className="payload">{`before  tool_result: 4,000 tokens of src/cart.ts
after   tool_result: "[cleared, read src/cart.ts again]"`}</pre>
        <p>
          One catch: changing old messages empties the prompt cache from that point on. So clear a
          lot at once and rarely, not a little in every turn.
        </p>
      </>
    ),
  },
  compaction: {
    title: 'Summarise and start fresh',
    content: () => (
      <>
        <p>
          A model writes a summary of the conversation, and a new window starts with it. Tell it
          what must survive: the goal, decisions and their reasons, open problems, and file names.
        </p>
        <Picture
          title="What makes it into the new window"
          example={CASES.newWindow}
          rows={[
            [['160,000 tokens', 'data', 'conversation']],
            [['Model summarises', 'model', 'model']],
            [
              ['Instructions', 'code', 'system-prompt'],
              ['Summary', 'data'],
              ['Last files', 'data', 'files'],
            ],
          ]}
        />
        <p>
          A summary always loses something. Rules from the person should be copied word for word,
          and important facts belong in a file before you summarise.
        </p>
      </>
    ),
  },
  'free-space': {
    title: 'The free space',
    content: () => (
      <>
        <p>
          The reply needs room too, and so does the model’s reasoning. If the window is full to the
          last token, the answer is cut off or the call fails.
        </p>
        <p>
          Start clearing at about 80 percent, not at 100. One large tool result can use up the rest
          in a single turn.
        </p>
      </>
    ),
  },
  documents: {
    title: 'Large documents',
    content: () => (
      <>
        <p>
          Four hundred pages do not fit, and most of them would not help. The alternative is a list
          of contents in the prompt and a tool that opens single pages.
        </p>
        <Picture
          title="Look it up when needed"
          example={CASES.lookUp}
          rows={[
            [['List of files', 'data', 'files']],
            [['Model picks one', 'model', 'model']],
            [['read_file', 'world', 'lookup']],
            [['Two pages in\nthe window', 'data', 'window']],
          ]}
        />
        <p>
          This takes an extra turn or two but keeps the window small. For things that are needed
          every time, put them in from the start.
        </p>
      </>
    ),
  },
  skill: {
    title: 'A skill',
    content: () => (
      <>
        <p>
          A folder with instructions for one kind of task, such as “fill in our expense form”. The
          model sees only its name and description until a task matches.
        </p>
        <pre className="payload">{`---
name: expense-report
description: Fill in the monthly expense form.
  Use when someone mentions receipts or expenses.
---
1. Read every receipt in the folder.
2. Run scripts/total.py to add them up.
3. ...`}</pre>
        <Picture
          title="Opened a layer at a time"
          example={CASES.layers}
          rows={[
            [['Name and description\nalways', 'data']],
            [['Instructions\nwhen the task matches', 'data', 'instructions']],
            [['Scripts and files\nwhen a step needs them', 'data', 'files']],
          ]}
        />
      </>
    ),
  },
  memory: {
    title: 'Memory',
    content: () => (
      <>
        <p>
          Anything kept outside the window for later sessions, usually in files or a database. The
          model itself learns nothing from your conversations.
        </p>
        <Picture
          title="Three things worth keeping"
          example={CASES.keep}
          rows={[
            [['Memory', 'data']],
            [
              ['Facts\nport 5433', 'data', 'memory-write'],
              ['Wishes\nbe brief', 'person', 'person'],
              ['Lessons\nX is slow', 'data', 'memory-write'],
            ],
          ]}
        />
        <p>
          Memory gets old. Store the date, replace facts that changed, and let people read and
          delete what is stored about them.
        </p>
      </>
    ),
  },
  'memory-write': {
    title: 'Writing to memory',
    content: () => (
      <>
        <p>
          The model calls a tool such as “save note”. Good notes are short, true for longer than
          today, and hard to find elsewhere. What the code already shows does not belong here.
        </p>
        <p>
          Be careful with text from outside. If a web page can cause a note, an attacker can plant
          an instruction that works in every later session.
        </p>
        <Picture
          title="Before a note is stored"
          example={CASES.beforeNote}
          rows={[
            [['“Tests need port 5433”', 'model', 'model']],
            [['Checked by the agent,\nor only read somewhere?', 'code', 'untrusted']],
            [['Already known?', 'code', 'memory-read']],
            [['Store it with a date', 'data', 'memory']],
          ]}
        />
      </>
    ),
  },
  'memory-read': {
    title: 'Reading from memory',
    content: () => (
      <>
        <p>
          At the start of a session, your code puts notes into the prompt. A few short ones can
          always be there. For many, load only an index, and let the model open what it needs.
        </p>
        <p>
          Mark them as notes, with their date. The model should check a note before it relies on it,
          because the port may have changed since.
        </p>
      </>
    ),
  },
  'system-prompt': {
    title: 'The system prompt',
    content: () => (
      <>
        <p>
          Instructions that come before the conversation: who the agent is, how it should work, what
          it must not do, and facts such as today’s date.
        </p>
        <Picture
          title="How it is put together"
          example={CASES.assembled}
          rows={[
            [
              ['Role and\nrules', 'code', 'instructions'],
              ['Project\nnotes', 'data', 'project-notes'],
              ['Memory', 'data', 'memory-read'],
            ],
            [['System prompt', 'code']],
            [['Model', 'model', 'model']],
          ]}
        />
        <p>
          Put the parts that never change first. The provider can then reuse its work on them, and
          cached input costs about a tenth of the normal price at Anthropic.
        </p>
      </>
    ),
  },
  instructions: {
    title: 'Instructions',
    content: () => (
      <>
        <p>
          The model follows them most of the time, but nothing forces it to. Give the reason with
          the rule: “Use pnpm, because npm breaks the lock file” is followed more reliably than “Use
          pnpm”.
        </p>
        <Picture
          title="Where a rule belongs"
          example={CASES.ruleHome}
          rows={[
            [['Must it hold every time?', 'code', 'hook']],
            [
              ['No: write it\nin the prompt', 'model', 'system-prompt'],
              ['Yes: put it\nin code', 'code', 'hook'],
            ],
          ]}
        />
      </>
    ),
  },
  'project-notes': {
    title: 'Project notes',
    content: () => (
      <>
        <p>
          A file in the project, such as AGENTS.md or CLAUDE.md, that the harness adds to every
          session. It holds what a new colleague would need to be told.
        </p>
        <pre className="payload">{`# Shop backend
- Start: pnpm dev. Tests: pnpm test <file>
- Money is always in cents.
- Never edit src/generated, run pnpm codegen.`}</pre>
        <p>
          Every line costs tokens in every call. Add one when the agent gets something wrong twice,
          and delete what is no longer true.
        </p>
      </>
    ),
  },
  conversation: {
    title: 'The conversation',
    content: () => (
      <>
        <p>
          What the person and the model wrote, in order. It is small compared with tool results, but
          it contains the most important part: what the person actually wants.
        </p>
        <pre className="payload">{`user       Fix the failing test
assistant  [asks for: npm test]
user       [result: 1 failed, cart.test.ts:14]
assistant  [asks for: edit cart.ts]
...`}</pre>
        <p>
          Tool results travel as messages with the role “user”, although no person wrote them. So
          your code has to keep track of who said what.
        </p>
      </>
    ),
  },
}
