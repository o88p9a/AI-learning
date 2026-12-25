export const LESSON_ID = 'attention'

export const SECTIONS = [
  { id: 'projections', title: 'Each token becomes a query, a key and a value' },
  { id: 'scores', title: 'A dot product scores each pair' },
  { id: 'position', title: 'Rotation tells the head how far apart tokens are' },
  { id: 'softmax', title: 'Softmax turns scores into shares' },
  { id: 'scaling', title: 'Dividing by √d keeps softmax balanced' },
  { id: 'mask', title: 'The mask hides the future' },
  { id: 'mix', title: 'The output is a weighted mix of values' },
  { id: 'heads', title: 'Several heads ask different questions' },
  { id: 'block', title: 'Where attention sits in the model' },
  { id: 'cache', title: 'The KV cache is what long context costs' },
  { id: 'quiz', title: 'Quiz' },
] as const

export type SectionId = (typeof SECTIONS)[number]['id']
