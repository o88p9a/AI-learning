import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'no-attention',
    prompt: 'You remove attention from every layer and keep the rest. What can the prediction after “The keys to the” depend on?',
    options: [
      { text: 'Only on the last “the” and its position', why: 'Feed-forward parts treat each token alone, so nothing from “keys” could ever reach the last position.' },
      { text: 'On all four words, but less precisely', why: 'There would be no route between tokens at all.' },
      { text: 'On nothing, so the output is random', why: 'The last token’s own vector still goes through the layers.' },
    ],
    answer: 0,
    section: 'layer',
  },
  {
    id: 'shape',
    prompt: 'A 200-token prompt goes into a model with width 4,096 and 32 layers. What shape comes out of layer 20?',
    options: [
      { text: '1 × 4,096, because layers summarise the text', why: 'Nothing is summarised. Only after the last layer do you pick out one row.' },
      { text: '200 × 4,096', why: 'Every layer keeps one vector per token at the same width, so its output can be added to its input.' },
      { text: '200 × 128, because the width is divided over the layers', why: 'Heads split the width, layers do not, and the heads are joined again.' },
    ],
    answer: 1,
    section: 'path',
  },
  {
    id: 'width',
    prompt: 'You double the width of a model, including its feed-forward size, and keep the number of layers. How do the layer parameters change?',
    options: [
      { text: 'About 2 times as many', why: 'That would be the effect of doubling the number of layers.' },
      { text: 'They stay the same', why: 'Matrices have to fit the vectors, so they grow too.' },
      { text: 'About 4 times as many', why: 'Each matrix grows in both directions.' },
    ],
    answer: 2,
    section: 'parameters',
  },
  {
    id: 'moe-memory',
    prompt: 'A mixture-of-experts model stores 47 billion parameters and uses 13 billion per token. What do you need to host it?',
    options: [
      { text: 'Memory for 13 billion, since only those run', why: 'Which 13 billion changes with every token and layer.' },
      { text: 'Memory for 47 billion, with computation similar to a 13-billion model', why: 'Any expert may be needed next, so all must be loaded. The work per token stays small.' },
      { text: 'Memory and computation for 60 billion', why: 'The 13 billion are part of the 47.' },
    ],
    answer: 1,
    section: 'experts',
  },
  {
    id: 'residual',
    prompt: 'Why does each part add to its input instead of replacing it?',
    options: [
      { text: 'Later layers can still use earlier information, and deep stacks can be trained', why: 'The addition gives both information and training corrections a direct route.' },
      { text: 'Adding is faster than copying on a GPU', why: 'Speed is not the reason. The gain is in what the model can learn.' },
      { text: 'It keeps the probabilities adding up to 100%', why: 'Softmax does that at the very end.' },
    ],
    answer: 0,
    section: 'stream',
  },
]
