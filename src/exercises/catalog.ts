import { codingAgents } from './content/codingAgents'
import { companySearch } from './content/companySearch'
import { invoicePipeline } from './content/invoicePipeline'
import { modelServing } from './content/modelServing'
import { refundAgent } from './content/refundAgent'
import { supportChat } from './content/supportChat'
import type { Exercise } from './types'

/** In the order they are meant to be solved, from easy to hard. */
export const EXERCISES: readonly Exercise[] = [
  supportChat,
  invoicePipeline,
  companySearch,
  refundAgent,
  modelServing,
  codingAgents,
]
