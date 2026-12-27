import { CASES } from './cases'
import type { SysSpec, SysStep, Variant } from '../../../components/diagrams/SystemDiagram'

export const PARTS: SysSpec = {
  height: 432,
  nodes: [
    {
      id: 'task',
      topic: 'eval-task',
      label: 'Task\nprompt and goal',
      x: 150,
      y: 36,
      w: 170,
      actor: 'data',
    },
    {
      id: 'env',
      topic: 'eval-environment',
      label: 'Fresh copy of\nthe world',
      x: 150,
      y: 126,
      w: 170,
      actor: 'world',
    },
    {
      id: 'agent',
      topic: 'eval-trial',
      label: 'Agent works on it',
      x: 150,
      y: 212,
      w: 170,
      actor: 'model',
    },
    {
      id: 'transcript',
      topic: 'trace',
      label: 'Transcript\nwhat it did',
      x: 80,
      y: 302,
      w: 136,
      actor: 'data',
    },
    {
      id: 'outcome',
      topic: 'eval-outcome',
      label: 'Outcome\nwhat changed',
      x: 244,
      y: 302,
      w: 136,
      actor: 'data',
    },
    { id: 'grader', topic: 'grader', label: 'Graders', x: 150, y: 396, w: 130, actor: 'code' },
    { id: 'score', topic: 'pass-rate', label: 'Pass rate', x: 296, y: 396, w: 100, actor: 'code' },
  ],
  edges: [
    { id: 'a', from: 'task', to: 'env' },
    { id: 'b', from: 'env', to: 'agent' },
    { id: 'c', from: 'agent', to: 'transcript' },
    { id: 'd', from: 'agent', to: 'outcome' },
    { id: 'e', from: 'transcript', to: 'grader' },
    { id: 'f', from: 'outcome', to: 'grader' },
    { id: 'g', from: 'grader', to: 'score' },
    { id: 'h', from: 'score', to: 'env', label: 'next trial', via: [[336, 126]], at: [288, 116] },
  ],
}

export const PARTS_STEPS: readonly SysStep[] = [
  {
    title: 'A task',
    text: 'The prompt plus a clear definition of success. Two experts who read it should agree on whether a result passes.',
    facts: {
      in: 'A real case',
      out: 'A prompt and a definition of success',
      risk: 'the goal can be read in two ways, so the score measures luck',
    },
    on: ['task'],
  },
  {
    title: 'A fresh world',
    text: 'A new database, folder or test account for each run. Leftovers from the last run would help or harm the next one.',
    facts: {
      in: 'A snapshot of the data',
      out: 'A clean copy for one run',
      risk: 'leftovers from the last run make a broken agent pass',
    },
    on: ['task', 'a', 'env'],
  },
  {
    title: 'One trial',
    text: 'The real agent runs, with its real harness. You are testing the model and the harness together.',
    facts: {
      in: 'The task and the copy',
      out: 'A finished or stopped run',
      cost: 'As much as a real run',
      risk: 'the test harness differs from the one in production',
    },
    on: ['env', 'b', 'agent'],
  },
  {
    title: 'Two kinds of evidence',
    text: 'The transcript shows every message and tool call. The outcome is the state of the world at the end.',
    facts: {
      in: 'The run',
      out: 'What it said, and what really changed',
      risk: 'you read only what the agent claims it did',
    },
    on: ['agent', 'c', 'transcript', 'd', 'outcome'],
  },
  {
    title: 'Graders decide',
    text: 'Each one checks a single thing, such as “the refund exists” or “no other order was touched”.',
    facts: {
      in: 'Transcript and outcome',
      out: 'Pass or fail for each check',
      risk: 'you demand one exact path, and a better one fails',
    },
    on: ['transcript', 'e', 'outcome', 'f', 'grader'],
  },
  {
    title: 'Run it again',
    text: 'The model is not the same twice, so one trial says little. Repeat it and count how often it passes.',
    facts: {
      in: 'The same task',
      out: 'A rate, such as 8 of 10',
      cost: 'Every repeat costs a full run',
      risk: 'you compare two prompts after a single run of each',
    },
    on: ['grader', 'g', 'score', 'h', 'env'],
  },
]

export const GRADERS: readonly Variant[] = [
  {
    id: 'code',
    name: 'Code',
    example: CASES.gradeCode,
    spec: {
      height: 150,
      nodes: [
        {
          id: 'in',
          topic: 'eval-outcome',
          label: 'Outcome\nrefund: €49',
          x: 72,
          y: 75,
          w: 124,
          actor: 'data',
        },
        {
          id: 'check',
          topic: 'code-grader',
          label: 'refund === 49',
          x: 244,
          y: 75,
          w: 144,
          actor: 'code',
        },
      ],
      edges: [{ id: 'a', from: 'in', to: 'check' }],
    },
    steps: [
      {
        title: 'Use it wherever you can',
        text: 'Fast, free and always the same answer. But it is strict: a check for “49.00” fails a correct “€49”. Good for tests, database state, prices and formats.',
        on: ['in', 'a', 'check'],
      },
    ],
  },
  {
    id: 'model',
    name: 'A model',
    example: CASES.gradeModel,
    spec: {
      height: 296,
      nodes: [
        { id: 'in', topic: 'trace', label: 'Conversation', x: 92, y: 32, w: 140, actor: 'data' },
        { id: 'rubric', label: 'Rubric\none question', x: 268, y: 36, w: 140, actor: 'data' },
        {
          id: 'judge',
          topic: 'model-judge',
          label: 'Judge model',
          x: 180,
          y: 140,
          w: 180,
          actor: 'model',
        },
        { id: 'yes', topic: 'model-judge', label: 'Pass', x: 60, y: 256, w: 90, actor: 'code' },
        { id: 'no', topic: 'model-judge', label: 'Fail', x: 170, y: 256, w: 90, actor: 'code' },
        {
          id: 'unknown',
          topic: 'model-judge',
          label: 'Cannot tell',
          x: 288,
          y: 256,
          w: 116,
          actor: 'code',
        },
      ],
      edges: [
        { id: 'a', from: 'in', to: 'judge' },
        { id: 'b', from: 'rubric', to: 'judge' },
        {
          id: 'c',
          from: 'judge',
          to: 'yes',
          via: [
            [110, 198],
            [60, 198],
          ],
        },
        { id: 'd', from: 'judge', to: 'no' },
        {
          id: 'e',
          from: 'judge',
          to: 'unknown',
          via: [
            [250, 198],
            [288, 198],
          ],
        },
      ],
    },
    steps: [
      {
        title: 'For what code cannot see',
        text: 'Was the reply polite? Does the source support the claim? Ask one precise question at a time.',
        on: ['in', 'rubric', 'a', 'b', 'judge'],
      },
      {
        title: 'Give it a way out',
        text: 'Without “cannot tell”, a judge guesses. Compare its verdicts with a person’s before you trust it, and again when you change the judge.',
        on: ['judge', 'c', 'd', 'e', 'yes', 'no', 'unknown'],
      },
    ],
  },
  {
    id: 'person',
    name: 'A person',
    example: CASES.gradePerson,
    spec: {
      height: 280,
      nodes: [
        {
          id: 'sample',
          topic: 'trace',
          label: '30 conversations',
          x: 180,
          y: 30,
          w: 170,
          actor: 'data',
        },
        {
          id: 'expert',
          topic: 'human-grader',
          label: 'Expert',
          x: 80,
          y: 136,
          w: 110,
          actor: 'person',
        },
        {
          id: 'judge',
          topic: 'model-judge',
          label: 'Judge model',
          x: 270,
          y: 136,
          w: 130,
          actor: 'model',
        },
        {
          id: 'compare',
          topic: 'human-grader',
          label: 'Do they agree?',
          x: 180,
          y: 246,
          w: 170,
          actor: 'code',
        },
      ],
      edges: [
        { id: 'a', from: 'sample', to: 'expert' },
        { id: 'b', from: 'sample', to: 'judge' },
        { id: 'c', from: 'expert', to: 'compare' },
        { id: 'd', from: 'judge', to: 'compare' },
      ],
    },
    steps: [
      {
        title: 'The standard for the other two',
        text: 'Too slow and costly for every run. Use experts to define what good means, and to check a sample of the judge’s verdicts.',
        on: ['sample', 'a', 'b', 'expert', 'judge', 'c', 'd', 'compare'],
      },
    ],
  },
]

export const SUITE: SysSpec = {
  height: 408,
  nodes: [
    {
      id: 'failure',
      topic: 'real-failure',
      label: 'A real failure',
      x: 96,
      y: 30,
      w: 150,
      actor: 'world',
    },
    {
      id: 'write',
      topic: 'eval-task',
      label: 'Write a task\nthat shows it',
      x: 96,
      y: 126,
      w: 150,
      actor: 'code',
    },
    {
      id: 'capability',
      topic: 'capability-eval',
      label: 'Capability set\npasses 30%',
      x: 96,
      y: 236,
      w: 150,
      actor: 'data',
    },
    {
      id: 'improve',
      label: 'Change prompt,\ntools or model',
      x: 276,
      y: 236,
      w: 144,
      actor: 'code',
    },
    {
      id: 'regression',
      topic: 'regression-eval',
      label: 'Regression set\npasses 100%',
      x: 96,
      y: 364,
      w: 150,
      actor: 'data',
    },
    { id: 'ship', label: 'Release', x: 276, y: 364, w: 120, actor: 'code' },
  ],
  edges: [
    { id: 'a', from: 'failure', to: 'write' },
    { id: 'b', from: 'write', to: 'capability' },
    { id: 'c', from: 'capability', to: 'improve', shift: -12 },
    { id: 'd', from: 'improve', to: 'capability', shift: 12 },
    { id: 'e', from: 'capability', to: 'regression', label: 'once it passes' },
    { id: 'f', from: 'regression', to: 'ship' },
    {
      id: 'g',
      from: 'ship',
      to: 'failure',
      label: 'watch it',
      via: [
        [354, 364],
        [354, 30],
      ],
      at: [312, 20],
    },
  ],
}

export const SUITE_STEPS: readonly SysStep[] = [
  {
    title: 'Start with what went wrong',
    text: 'Support tickets, bug reports, and the things you test by hand before a release. Twenty to fifty tasks are enough to begin.',
    facts: {
      in: 'Tickets, bug reports, checks done by hand',
      out: '20 to 50 tasks',
      risk: 'you wait for a perfect set and never start',
    },
    on: ['failure', 'a', 'write'],
  },
  {
    title: 'A set that is hard',
    text: 'Capability tasks ask “what can it learn to do?” A low score is good news, because there is room to improve.',
    facts: {
      in: 'Tasks the agent often fails',
      out: 'A low score with room to grow',
      risk: 'some tasks cannot be solved by anyone',
    },
    on: ['write', 'b', 'capability'],
  },
  {
    title: 'Change one thing, measure',
    text: 'Now you can compare prompts, tools and models with a number instead of a feeling.',
    facts: {
      in: 'One change',
      out: 'A new score to compare',
      cost: 'A full run of the set, several times',
      risk: 'you change two things and cannot say which one helped',
    },
    on: ['capability', 'c', 'improve', 'd'],
  },
  {
    title: 'A set that must not break',
    text: 'Tasks that pass reliably move over. They ask “can it still do this?” and any drop is an alarm.',
    facts: {
      in: 'Tasks that pass reliably',
      out: 'An alarm when one stops passing',
    },
    on: ['capability', 'e', 'regression'],
  },
  {
    title: 'Release and keep looking',
    text: 'Users will find cases you did not think of. Each one is the next task.',
    facts: {
      in: 'Real use',
      out: 'The next tasks',
      risk: 'you stop reading transcripts because the score is high',
    },
    on: ['regression', 'f', 'ship', 'g', 'failure'],
  },
]
