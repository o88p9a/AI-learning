import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'forum',
    prompt:
      'A public forum contains good answers to common questions. Anyone can post there. How do you use it?',
    options: [
      {
        text: 'Index it like any other source',
        why: 'Then anyone on the internet can decide what your assistant says.',
      },
      {
        text: 'Index it, and tell the model to be careful',
        why: 'The model cannot check facts it has no other source for, and planted instructions are written to get past such warnings.',
      },
      {
        text: 'Use it to find questions, and let the owner of the topic write the answers',
        why: 'You get the value, which is knowing what people ask, without trusting text from strangers.',
      },
    ],
    answer: 2,
    section: 'audit',
  },
  {
    id: 'crash',
    prompt:
      'A connector saves its new bookmark, then crashes before it writes the documents. What happens on the next run?',
    options: [
      {
        text: 'It starts after those documents, and they stay missing without any error',
        why: 'As far as the connector knows, they are done. Save both in one transaction, or the documents first.',
      },
      {
        text: 'It fetches the documents again',
        why: 'That would happen if the bookmark had not moved. It is the harmless order.',
      },
      {
        text: 'It stops with an error',
        why: 'Nothing looks wrong to it. That is what makes this mistake expensive.',
      },
    ],
    answer: 0,
    section: 'connector',
  },
  {
    id: 'deleted-page',
    prompt:
      'Your sync asks every hour for pages edited since the last run. A page with a wrong phone number was deleted yesterday, and the assistant still quotes it. Why?',
    options: [
      {
        text: 'The hour is not over yet',
        why: 'It was deleted yesterday, so many runs have passed since then.',
      },
      {
        text: 'A deleted page does not appear in a list of edited pages',
        why: 'You need the source’s list of changes including deletions, or a regular comparison of the complete lists.',
      },
      {
        text: 'The model remembers the page from earlier',
        why: 'A model keeps nothing between requests. The passage is still in your index.',
      },
    ],
    answer: 1,
    section: 'changes',
  },
  {
    id: 'better-parser',
    prompt: 'You fixed how tables in PDFs are read. What do you have to run again?',
    options: [
      {
        text: 'Everything, starting with the download from all sources',
        why: 'If you kept the raw copy, the sources do not need to be asked again.',
      },
      { text: 'Only the embedding step', why: 'It would embed the same broken text again.' },
      {
        text: 'Extraction and what follows, starting from the raw copy',
        why: 'That is what the raw copy is for. Pages whose text does not change can be skipped after extraction.',
      },
    ],
    answer: 2,
    section: 'stages',
  },
  {
    id: 'group-names',
    prompt: 'A company of 5,000 has frequent team changes. What do you store with each passage?',
    options: [
      {
        text: 'The groups that may read it',
        why: 'When someone changes teams, only the list of group members changes. The passages stay as they are.',
      },
      {
        text: 'The people who may read it',
        why: 'One team change could mean rewriting tens of thousands of passages, and until that is done the person keeps their access.',
      },
      {
        text: 'Nothing, and the prompt tells the model who is asking',
        why: 'Then every passage reaches the model, and a clever question gets it out.',
      },
    ],
    answer: 0,
    section: 'permissions',
  },
]
