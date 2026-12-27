import type { DrillTopic } from '../../components/drill/DrillDown'
import { CodeExample } from '../../components/CodeExample'
import { FlowDiagram } from '../../components/FlowDiagram'
import type { DutyKind } from '../data'
import { longDate } from '../model'
import { CASES } from './cases'
import { step } from './flow'

/* Pipeline */

const EVAL_CODE = (
  <CodeExample
    title="A small eval that runs like a test"
    samples={[
      {
        language: 'TypeScript',
        code: `const cases = [
  { question: 'Can I return a gift?', mustCite: 'returns.md' },
  { question: 'Do you ship to Norway?', mustCite: 'shipping.md' },
]

test('answers cite the right page', async () => {
  let passed = 0
  for (const { question, mustCite } of cases) {
    const answer = await askAssistant(question)
    if (answer.sources.includes(mustCite)) passed++
  }
  // Output varies, so require a rate and not perfection.
  expect(passed / cases.length).toBeGreaterThanOrEqual(0.9)
})`,
      },
    ]}
  />
)

const EVAL_LOOP = (
  <>
    <p>An eval is a set of inputs with a way to score the output. It grows out of real failures.</p>
    <FlowDiagram
      title="How an eval set grows"
      example={CASES.evalSet}
      steps={[
        step('trace', 'Record', 'Store what the system did in production: prompts, tool calls and results.'),
        step('find', 'Find failures', 'From complaints, corrections, or reading a sample every week.'),
        step('case', 'Write a case', 'The input, and what a good answer must contain.', EVAL_CODE),
        step(
          'score',
          'Score',
          'With code where possible. With a second model where it needs judgment.',
          <p>
            A model as judge needs checking too. Compare its scores with those of a person on a few
            dozen cases before you trust it.
          </p>,
        ),
        step('gate', 'Gate changes', 'Run the set on every change of prompt, model or tool.'),
      ]}
      loop={{ from: 4, to: 0, label: 'New version' }}
    />
  </>
)

const STAGES: Record<string, DrillTopic['content']> = {
  Write: (
    <>
      <p>
        An agent can open many changes at once, so this stage grows first. More changes help only if
        the next stages can take them.
      </p>
      <FlowDiagram
        title="Make each change easier to check"
        example={CASES.easierChanges}
        steps={[
          step('spec', 'Say what done means', 'Write the acceptance criteria before the agent starts.'),
          step('small', 'Keep it small', 'One purpose per change. Reviewers find less in long diffs.'),
          step('prove', 'Attach proof', 'Test output, a screenshot or a recording, so the reviewer does not start from zero.'),
        ]}
      />
    </>
  ),
  Review: (
    <>
      <p>A person should read only what a machine cannot decide.</p>
      <FlowDiagram
        title="What happens before a person looks"
        example={CASES.beforePerson}
        steps={[
          step('format', 'Format and types', 'Fully automatic. Nobody should comment on these.'),
          step('tests', 'Tests', 'Show that the behavior is right and that nothing else broke.'),
          step('evals', 'Evals', 'Do for prompts and models what tests do for code.', EVAL_LOOP),
          step('ai', 'AI review', 'Points a person to risky lines. It misses things, so it does not approve.'),
          step(
            'person',
            'Person',
            'Decides whether this is the right change, and owns it.',
            <p>
              Give risk a price: a text change can pass with one quick look, while a change to
              payments or access needs a careful one.
            </p>,
          ),
        ]}
      />
    </>
  ),
  'Test and release': (
    <>
      <p>
        DORA links AI use to less stable releases. More changes means more chances to break
        something, so releasing must be easy to undo.
      </p>
      <FlowDiagram
        title="A release that can fail safely"
        example={CASES.safeRelease}
        steps={[
          step('flag', 'Behind a flag', 'The code is live but switched off.'),
          step('few', 'A few users', 'Turn it on for 1% and compare error rates, cost and quality.'),
          step('all', 'Everyone', 'Continue only while the numbers hold.'),
          step('back', 'Or go back', 'Switch the flag off. For AI features, keep the old prompt and model ready too.'),
        ]}
      />
    </>
  ),
}

export const stageTopic = (name: string): DrillTopic => ({ title: name, content: STAGES[name] })

/* EU AI Act */

const HIGH_RISK = (
  <FlowDiagram
    title="What a high-risk system needs"
    example={CASES.highRiskNeeds}
    steps={[
      step('risk', 'Risk management', 'Find what can go wrong, reduce it, and repeat for as long as the system is in use.'),
      step('data', 'Good data', 'Check training and test data for gaps and bias.'),
      step('docs', 'Documentation and logs', 'Explain how it works, and record events automatically so that problems can be traced.'),
      step('human', 'Human oversight', 'A person must be able to understand the output, overrule it and stop the system.'),
      step('robust', 'Accuracy and security', 'Measure it, state it, and protect it against attacks.'),
    ]}
  />
)

const WHICH_RISK = (
  <FlowDiagram
    title="Is a system high-risk?"
    example={CASES.isHighRisk}
    steps={[
      step('product', 'Part of a regulated product?', 'A safety component in a medical device, machine or vehicle can count. These have until August 2028.'),
      step('area', 'In a listed area?', 'The list includes hiring, education, credit scoring, law enforcement and access to public services.'),
      step('influence', 'Does it affect decisions?', 'Some narrow helper tasks in these areas are exempt. Profiling people is not.'),
      step('duties', 'High-risk', 'Then the full requirements apply.', HIGH_RISK),
    ]}
  />
)

const MARKING = (
  <FlowDiagram
    title="Marking generated content"
    example={CASES.marking}
    steps={[
      step('make', 'Generate', 'The model makes an image, audio, video or text.'),
      step(
        'mark',
        'Mark',
        'The provider adds a mark that software can detect.',
        <p>
          Two common ways are signed metadata, such as C2PA, and a watermark in the content itself.
          Metadata is precise but easily lost when a file is converted. A watermark survives more,
          but carries less.
        </p>,
      ),
      step('show', 'Tell people', 'Realistic fakes of people, places or events also need a visible label.'),
    ]}
  />
)

const TELLING = (
  <FlowDiagram
    title="Telling people that it is AI"
    example={CASES.telling}
    steps={[
      step('start', 'At the start', 'Say it by the first message at the latest, clearly and in plain words.'),
      step('voice', 'In every channel', 'A phone bot has to say it aloud.'),
      step('obvious', 'Unless it is obvious', 'There is an exception when any reasonable person would know. Relying on it is a risk.'),
    ]}
  />
)

const MODEL_DUTIES = (
  <FlowDiagram
    title="What a model provider must do"
    example={CASES.provider}
    steps={[
      step('docs', 'Document the model', 'For the authorities, and for the companies that build on it.'),
      step('copyright', 'Respect copyright', 'Have a policy that follows EU copyright law, including opt-outs.'),
      step('data', 'Summarize training data', 'Publish a summary of what the model was trained on.'),
      step('systemic', 'Extra for the largest', 'The most powerful models must also be tested for serious risks, and incidents reported.'),
    ]}
  />
)

const DUTIES: Record<DutyKind, DrillTopic['content']> = {
  model: (
    <>
      <p>
        This is about companies that release a model of their own. Calling someone else’s model
        through an API does not make you its provider.
      </p>
      {MODEL_DUTIES}
    </>
  ),
  telling: TELLING,
  marking: MARKING,
  'high-risk': WHICH_RISK,
}

export const dutyTopic = (date: string, duty: string, kind: DutyKind): DrillTopic => ({
  title: longDate(date),
  content: (
    <>
      <p>{duty}</p>
      {DUTIES[kind]}
      <p>
        A simplified summary for learning, not legal advice. The{' '}
        <a href="https://fpf.org/blog/the-ai-act-implementation-timeline-what-changes-under-the-ai-omnibus" target="_blank" rel="noreferrer">
          timeline by the Future of Privacy Forum
        </a>{' '}
        has the details of the dates.
      </p>
    </>
  ),
})
