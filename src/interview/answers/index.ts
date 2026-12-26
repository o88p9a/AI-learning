import type { QuestionId } from '../list'
import type { Answer } from '../types'
import { AGENTS } from './agents'
import { DESIGN } from './design'
import { MODELS } from './models'
import { QUALITY } from './quality'
import { RETRIEVAL } from './retrieval'
import { SERVING } from './serving'

export const ANSWERS: Readonly<Record<QuestionId, Answer>> = {
  ...MODELS,
  ...SERVING,
  ...RETRIEVAL,
  ...AGENTS,
  ...QUALITY,
  ...DESIGN,
}
