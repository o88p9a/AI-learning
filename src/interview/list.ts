import type { QuestionSummary, TopicId } from './types'

export interface Topic {
  id: TopicId
  title: string
  summary: string
  /** How long a spoken answer should take. */
  minutes: number
}

export const TOPICS: readonly Topic[] = [
  {
    id: 'models',
    title: 'Language models',
    summary: 'How a model works, and what follows from it for your product.',
    minutes: 2,
  },
  {
    id: 'serving',
    title: 'Speed and cost',
    summary: 'What makes a model slow or expensive, and what you can do about it.',
    minutes: 2,
  },
  {
    id: 'retrieval',
    title: 'RAG and search',
    summary: 'Finding the right text, and proving that you found it.',
    minutes: 2,
  },
  {
    id: 'agents',
    title: 'Agents and tools',
    summary: 'Letting a model act, and keeping the run under control.',
    minutes: 2,
  },
  {
    id: 'quality',
    title: 'Testing and safety',
    summary: 'How you know it works, and how you limit the damage when it does not.',
    minutes: 2,
  },
  {
    id: 'design',
    title: 'System design',
    summary: 'Outline a whole system. Each question has an exercise or lesson to go deeper.',
    minutes: 5,
  },
]

/** By topic, and from easy to hard within each. */
export const QUESTIONS = [
  { id: 'next-token', topic: 'models', level: 'Easy', question: 'What does a language model actually do when it answers a question?' },
  { id: 'token-basics', topic: 'models', level: 'Easy', question: 'What is a token, and why should an engineer care?' },
  { id: 'temperature', topic: 'models', level: 'Easy', question: 'What does temperature do, and when would you set it to zero?' },
  { id: 'hallucination', topic: 'models', level: 'Easy', question: 'Why do language models make things up, and what can you do about it?' },
  { id: 'embedding-basics', topic: 'models', level: 'Easy', question: 'What is an embedding, and how do you compare two of them?' },
  { id: 'self-attention', topic: 'models', level: 'Medium', question: 'Explain self-attention to an engineer who has never seen it.' },
  { id: 'training-stages', topic: 'models', level: 'Medium', question: 'How does a model get from raw text to a helpful assistant?' },
  { id: 'rag-or-tuning', topic: 'models', level: 'Medium', question: 'When would you use RAG, and when would you fine-tune?' },
  { id: 'reliable-json', topic: 'models', level: 'Medium', question: 'Your code needs JSON from a model. How do you make that reliable?' },
  { id: 'long-context', topic: 'models', level: 'Medium', question: 'If a model accepts a million tokens, why not put everything in the prompt?' },
  { id: 'lora-basics', topic: 'models', level: 'Hard', question: 'How does LoRA work, and why is it cheaper than full fine-tuning?' },
  { id: 'positions', topic: 'models', level: 'Hard', question: 'Why does a transformer need position information, and how does rotary encoding provide it?' },
  { id: 'expert-models', topic: 'models', level: 'Hard', question: 'What is a mixture-of-experts model, and what do you gain and pay?' },

  { id: 'feels-slow', topic: 'serving', level: 'Easy', question: 'Users say your assistant feels slow. What do you look at first?' },
  { id: 'doubled-bill', topic: 'serving', level: 'Easy', question: 'Your monthly model bill has doubled. How do you find out why?' },
  { id: 'kv-cache', topic: 'serving', level: 'Medium', question: 'What is the KV cache, and what does it cost?' },
  { id: 'prompt-cache', topic: 'serving', level: 'Medium', question: 'How does prompt caching work, and how does it change the way you write prompts?' },
  { id: 'quantised-model', topic: 'serving', level: 'Medium', question: 'What changes when you quantise a model?' },
  { id: 'small-first', topic: 'serving', level: 'Medium', question: 'When would you send a request to a smaller model first?' },
  { id: 'batching', topic: 'serving', level: 'Hard', question: 'What is continuous batching, and what does a larger batch cost you?' },
  { id: 'speculative', topic: 'serving', level: 'Hard', question: 'How does speculative decoding speed up a model without changing its answers?' },

  { id: 'rag-walkthrough', topic: 'retrieval', level: 'Easy', question: 'Walk me through a RAG system, from a document to an answer.' },
  { id: 'why-rag', topic: 'retrieval', level: 'Easy', question: 'Why use RAG when the model already knows so much?' },
  { id: 'chunk-size', topic: 'retrieval', level: 'Medium', question: 'How do you decide how to split documents into chunks?' },
  { id: 'hybrid-search', topic: 'retrieval', level: 'Medium', question: 'Why combine keyword search with vector search?' },
  { id: 'reranker', topic: 'retrieval', level: 'Medium', question: 'What does a reranker add, and why not use it on every document?' },
  { id: 'search-metrics', topic: 'retrieval', level: 'Medium', question: 'How do you measure whether retrieval works?' },
  { id: 'wrong-answer', topic: 'retrieval', level: 'Medium', question: 'Your RAG assistant gave a wrong answer. How do you find the cause?' },
  { id: 'document-access', topic: 'retrieval', level: 'Medium', question: 'How do you stop a RAG assistant from revealing documents a user may not read?' },
  { id: 'stale-index', topic: 'retrieval', level: 'Medium', question: 'How do you keep a search index in step with documents that keep changing?' },
  { id: 'hnsw', topic: 'retrieval', level: 'Hard', question: 'How does an HNSW index find close vectors without comparing all of them?' },
  { id: 'filtered-search', topic: 'retrieval', level: 'Hard', question: 'You add a filter to a vector search, and it returns two results instead of ten. What happened?' },
  { id: 'agentic-search', topic: 'retrieval', level: 'Hard', question: 'When should search be a tool that an agent calls, instead of a fixed step before the model?' },

  { id: 'agent-or-workflow', topic: 'agents', level: 'Easy', question: 'What is the difference between a workflow and an agent, and how do you choose?' },
  { id: 'tool-call', topic: 'agents', level: 'Easy', question: 'What happens when a model “calls a tool”?' },
  { id: 'loop-end', topic: 'agents', level: 'Easy', question: 'Describe the loop an agent runs in. What makes it stop?' },
  { id: 'tool-design', topic: 'agents', level: 'Medium', question: 'What makes a tool easy for a model to use well?' },
  { id: 'tool-failure', topic: 'agents', level: 'Medium', question: 'A tool call fails in the middle of a run. What should happen?' },
  { id: 'mcp', topic: 'agents', level: 'Medium', question: 'What problem does MCP solve, and what does it not solve?' },
  { id: 'full-window', topic: 'agents', level: 'Medium', question: 'A long task is filling the context window. What are your options?' },
  { id: 'agent-memory', topic: 'agents', level: 'Medium', question: 'How would you let an agent remember things between sessions?' },
  { id: 'several-agents', topic: 'agents', level: 'Hard', question: 'When would you use several agents instead of one?' },
  { id: 'harness', topic: 'agents', level: 'Hard', question: 'What does an agent harness do around the model in a single turn?' },
  { id: 'hours-long-run', topic: 'agents', level: 'Hard', question: 'An agent has to work on a task for hours. How do you keep it reliable?' },

  { id: 'prompt-works', topic: 'quality', level: 'Easy', question: 'Your prompt seems to work. How do you find out whether it really does?' },
  { id: 'prompt-injection', topic: 'quality', level: 'Easy', question: 'What is prompt injection, and why is it hard to prevent?' },
  { id: 'model-judge', topic: 'quality', level: 'Medium', question: 'You want a model to grade the output of another model. When can you trust it?' },
  { id: 'agent-tests', topic: 'quality', level: 'Medium', question: 'How do you test an agent that never does the same thing twice?' },
  { id: 'new-model', topic: 'quality', level: 'Medium', question: 'A new model version comes out. How do you decide whether to switch?' },
  { id: 'guardrails', topic: 'quality', level: 'Medium', question: 'Where would you put guardrails around an assistant that talks to customers?' },
  { id: 'production-signals', topic: 'quality', level: 'Medium', question: 'What do you monitor once an LLM feature is live?' },
  { id: 'risky-abilities', topic: 'quality', level: 'Hard', question: 'An agent reads incoming email, sees private files and can send messages. What worries you?' },
  { id: 'human-approval', topic: 'quality', level: 'Hard', question: 'How do you decide which agent actions need a person’s approval?' },

  { id: 'design-support', topic: 'design', level: 'Medium', question: 'Design a support assistant that answers questions from product documentation.' },
  { id: 'design-invoices', topic: 'design', level: 'Medium', question: 'Design a pipeline that turns incoming invoices into accounting entries.' },
  { id: 'design-knowledge', topic: 'design', level: 'Medium', question: 'Design an internal knowledge base that an AI assistant can rely on.' },
  { id: 'design-company-search', topic: 'design', level: 'Hard', question: 'Design search across a company’s documents, where people have different permissions.' },
  { id: 'design-refunds', topic: 'design', level: 'Hard', question: 'Design an agent that can look up orders and pay refunds.' },
  { id: 'design-coding-agent', topic: 'design', level: 'Hard', question: 'Design a platform where agents turn issues into pull requests for many customers.' },
  { id: 'design-evaluation', topic: 'design', level: 'Hard', question: 'Design an evaluation pipeline for an LLM feature that ships every week.' },
] as const satisfies readonly QuestionSummary[]

export type QuestionId = (typeof QUESTIONS)[number]['id']
export type Question = QuestionSummary & { id: QuestionId }

export const QUESTION_LIST: readonly Question[] = QUESTIONS
export const findQuestion = (id: string | undefined) => QUESTION_LIST.find((question) => question.id === id)
export const topicOf = (question: QuestionSummary) => TOPICS.find(({ id }) => id === question.topic)!
