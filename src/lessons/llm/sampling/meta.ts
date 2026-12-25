import type { LessonMeta } from '../../registry'

const meta: LessonMeta = {
  sections: [
    { id: 'temperature', title: 'Temperature: how adventurous to be' },
    { id: 'cutoffs', title: 'Top-k and top-p: ignore the unlikely' },
    { id: 'stopping', title: 'One token at a time, until something stops it' },
    { id: 'thinking', title: 'Reasoning models write before they answer' },
    { id: 'repeatable', title: 'The same prompt can give different answers' },
  ],
}

export default meta
