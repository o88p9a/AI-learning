/** The whole course in learning order. A lesson without a folder yet shows as planned. */
export interface PathLesson {
  /** The lesson's folder name, anywhere under src/lessons, and its address: #/<id>. */
  id: string
  title: string
  /** One plain sentence that says what you will understand. */
  summary: string
}

export interface Stage {
  id: string
  title: string
  summary: string
  lessons: readonly PathLesson[]
}

export const PATH: readonly Stage[] = [
  {
    id: 'start',
    title: 'Start here',
    summary: 'The three ideas everything else builds on. No AI background needed.',
    lessons: [
      {
        id: 'what-is-an-llm',
        title: 'What is an LLM?',
        summary:
          'A program that predicts the next piece of text, and why that is enough to be useful.',
      },
      {
        id: 'rag',
        title: 'What RAG is and why it exists',
        summary: 'How a model answers from your documents instead of its memory.',
      },
      {
        id: 'agents',
        title: 'What an AI agent is',
        summary: 'What changes when a model can use tools in a loop.',
      },
    ],
  },
  {
    id: 'models',
    title: 'Inside language models',
    summary: 'What happens between your prompt and the reply.',
    lessons: [
      {
        id: 'tokens',
        title: 'Tokens',
        summary: 'How text is cut into the numbers a model reads, and why you pay for each one.',
      },
      {
        id: 'embeddings',
        title: 'Embeddings',
        summary: 'How a list of numbers can stand for meaning, and how computers compare it.',
      },
      {
        id: 'transformer',
        title: 'Inside a transformer',
        summary: 'The whole model from input to prediction, one layer at a time.',
      },
      {
        id: 'attention',
        title: 'How attention works',
        summary: 'How each word collects information from the words before it.',
      },
      {
        id: 'training',
        title: 'How models are trained',
        summary: 'From raw text to an assistant that follows instructions and reasons.',
      },
      {
        id: 'sampling',
        title: 'How the next token is chosen',
        summary: 'Temperature, top-p, and why the same prompt can give different answers.',
      },
      {
        id: 'context-window',
        title: 'The context window',
        summary: 'What the model can see, what it forgets, and what long prompts cost.',
      },
      {
        id: 'prompting',
        title: 'Prompts that work',
        summary: 'How to ask, get structured output, and test a prompt like code.',
      },
      {
        id: 'llm-limits',
        title: 'Hallucination and other limits',
        summary: 'Why models make things up, and how to build around it.',
      },
      {
        id: 'fine-tuning',
        title: 'Prompting, RAG or fine-tuning?',
        summary: 'Three ways to adapt a model, and how to pick the cheapest one that works.',
      },
      {
        id: 'inference',
        title: 'Running models in production',
        summary: 'Latency, batching, quantisation, and what a token costs to serve.',
      },
      {
        id: 'multimodal',
        title: 'Images, audio and video',
        summary: 'How the same kind of model reads and produces more than text.',
      },
    ],
  },
  {
    id: 'retrieval',
    title: 'Retrieval',
    summary: 'Finding the right text and getting it in front of the model.',
    lessons: [
      {
        id: 'rag-chunking',
        title: 'Preparing documents',
        summary: 'How to split and store documents so the right part can be found.',
      },
      {
        id: 'rag-indexes',
        title: 'How vector search stays fast',
        summary: 'How to find close matches among millions of vectors in milliseconds.',
      },
      {
        id: 'rag-search',
        title: 'Keyword, hybrid search and reranking',
        summary: 'Why keyword and vector search work better together, and how to sort the results.',
      },
      {
        id: 'rag-answers',
        title: 'From passages to a grounded answer',
        summary: 'How to get an answer that sticks to its sources and cites them.',
      },
      {
        id: 'rag-production',
        title: 'Evaluating and running RAG',
        summary: 'How to tell whether search failed or the model did, and keep it working.',
      },
    ],
  },
  {
    id: 'knowledge',
    title: 'Building a knowledge base',
    summary: 'Turning scattered pages, chats and files into something an assistant can rely on.',
    lessons: [
      {
        id: 'knowledge-base',
        title: 'How to build a knowledge base',
        summary: 'What it is, what belongs in it, and how to get from a pile of files to a first version.',
      },
      {
        id: 'kb-sources',
        title: 'Connecting the sources',
        summary: 'How to copy pages, changes, deletions and permissions out of other systems.',
      },
      {
        id: 'kb-content',
        title: 'Cleaning and structuring content',
        summary: 'How to handle copies and contradictions, and write pages that can be found.',
      },
      {
        id: 'kb-upkeep',
        title: 'Testing and maintaining it',
        summary: 'How to prove it works, fill the gaps, and stop it going out of date.',
      },
    ],
  },
  {
    id: 'agents',
    title: 'Agents',
    summary: 'Letting a model act, and keeping it under control.',
    lessons: [
      {
        id: 'agent-tools',
        title: 'How tool calling works',
        summary: 'How a model that only writes text gets your code to run.',
      },
      {
        id: 'agent-mcp',
        title: 'MCP: one plug for every tool',
        summary: 'A shared way to connect tools and data to any agent.',
      },
      {
        id: 'agent-context',
        title: 'Context and memory',
        summary: 'What to keep, summarise or drop when a task outgrows the context window.',
      },
      {
        id: 'agent-harness',
        title: 'The agent harness',
        summary: 'The loop around the model: prompts, tools, permissions, limits and recovery.',
      },
      {
        id: 'agent-teams',
        title: 'Planning and multi-agent systems',
        summary: 'When to use fixed steps, one agent, or several.',
      },
      {
        id: 'agent-evals',
        title: 'Testing agents',
        summary: 'How to test something that never runs the same way twice.',
      },
      {
        id: 'agent-safety',
        title: 'Safety and permissions',
        summary: 'Prompt injection, and how to limit the damage an agent can do.',
      },
    ],
  },
]

export const PATH_LESSONS: readonly PathLesson[] = PATH.flatMap((stage) => stage.lessons)

export function pathLesson(id: string): PathLesson {
  const lesson = PATH_LESSONS.find((l) => l.id === id)
  if (!lesson) throw new Error(`Lesson "${id}" is missing from src/lessons/path.ts`)
  return lesson
}
