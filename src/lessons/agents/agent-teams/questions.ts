import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'why-subagent',
    prompt: 'What is the most reliable reason to use a subagent?',
    options: [
      {
        text: 'It keeps a large side job out of the main window',
        why: 'The subagent reads a lot and returns a little. This helps even with a single subagent and no parallel work.',
      },
      {
        text: 'Two models are smarter than one',
        why: 'They are the same model with the same abilities. What changes is what each one sees.',
      },
      {
        text: 'It uses fewer tokens',
        why: 'In total it uses more, because every subagent needs its own instructions and its own reading.',
      },
    ],
    answer: 0,
    section: 'window',
  },
  {
    id: 'parallel-refactor',
    prompt:
      'You want to rename a central concept in 40 files. Do you give each of four agents ten files?',
    options: [
      {
        text: 'Yes, it is four times as fast',
        why: 'They will choose different names and patterns, and then somebody has to repair the mix.',
      },
      {
        text: 'Yes, but let them chat with each other',
        why: 'Agents are still poor at coordinating while they work. You would add talk without fixing the cause.',
      },
      {
        text: 'No, one agent writes, and others may search or review',
        why: 'The change is full of small decisions that must agree. Finding the places and checking the result can be shared.',
      },
    ],
    answer: 2,
    section: 'writer',
  },
  {
    id: 'missing-context',
    prompt: 'A worker returns a good answer to the wrong question. What was the most likely cause?',
    options: [
      {
        text: 'The model was too small',
        why: 'It answered well. It just did not know what you wanted.',
      },
      {
        text: 'The brief left out context that the lead had',
        why: 'A worker starts with an empty window. What feels obvious to the lead has to be written down.',
      },
      {
        text: 'It ran in parallel',
        why: 'Running at the same time does not change what the worker was told.',
      },
    ],
    answer: 1,
    section: 'brief',
  },
  {
    id: 'plan-benefit',
    prompt: 'Why does an agent that rewrites its to-do list after each step stay on course better?',
    options: [
      {
        text: 'The list repeats the goal at the end of the window',
        why: 'After 50 tool results the original task is far back. The fresh list brings it to where the model pays most attention.',
      },
      {
        text: 'The harness runs the steps on the list',
        why: 'Usually nothing executes the list. It works because the model reads it.',
      },
      {
        text: 'Lists use fewer tokens than sentences',
        why: 'It adds tokens. The benefit is focus, not size.',
      },
    ],
    answer: 0,
    section: 'plan',
  },
  {
    id: 'team-worth',
    prompt: 'Which task is the best fit for a team of agents?',
    options: [
      {
        text: 'Answering “what are our opening hours?”',
        why: 'One lookup. A team would multiply the cost for nothing.',
      },
      {
        text: 'Comparing the privacy rules of 12 countries for a legal report',
        why: 'Twelve independent searches, a lot of reading, and a result worth paying for.',
      },
      {
        text: 'Writing one difficult algorithm',
        why: 'It cannot be split into independent parts, and every part depends on the same idea.',
      },
    ],
    answer: 1,
    section: 'price',
  },
]
