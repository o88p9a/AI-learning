import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'when-mcp',
    prompt: 'You write one agent, and it needs one function from your own code. Do you need MCP?',
    options: [
      {
        text: 'Yes, tools only work through MCP',
        why: 'Tool calling works without it. MCP standardises how tools are shared between apps.',
      },
      {
        text: 'No, define the function as a normal tool',
        why: 'MCP pays off when several apps use a tool, or when someone else maintains it. Here it only adds a moving part.',
      },
      {
        text: 'Yes, it is faster',
        why: 'It adds a process or a network call, so it cannot be faster than a function in the same program.',
      },
    ],
    answer: 1,
    section: 'why',
  },
  {
    id: 'who-calls',
    prompt: 'Who sends the tools/call request to an MCP server?',
    options: [
      {
        text: 'The model',
        why: 'The model writes an ordinary tool request. It has no connection to any server.',
      },
      {
        text: 'The client inside the host',
        why: 'The host receives the model’s request, checks permission, and hands it to the client for that server.',
      },
      {
        text: 'The server, when it sees a matching question',
        why: 'Servers wait for requests. They never see your conversation unless the host sends them parts of it.',
      },
    ],
    answer: 1,
    section: 'parts',
  },
  {
    id: 'cart-state',
    prompt:
      'In the 2026-07-28 version, how does a shopping server remember a basket between two calls?',
    options: [
      {
        text: 'With the Mcp-Session-Id header',
        why: 'That header was removed together with protocol sessions.',
      },
      {
        text: 'By keeping the connection open',
        why: 'Each request stands alone and may reach a different server.',
      },
      {
        text: 'It returns a basket id, and the model passes it to the next call',
        why: 'State has a visible name now. The server must still check that this caller may use that basket.',
      },
    ],
    answer: 2,
    section: 'stateless',
  },
  {
    id: 'bad-date',
    prompt: 'A tool gets a departure date in the past. How should an MCP server report that?',
    options: [
      {
        text: 'As a result with isError: true and a helpful text',
        why: 'Hosts pass these to the model, which can then choose a valid date.',
      },
      {
        text: 'As a JSON-RPC error with a code',
        why: 'Those are for broken requests, such as an unknown tool. The model may never see them.',
      },
      {
        text: 'With HTTP status 500',
        why: 'That says the server broke, and tells nobody that the date was the problem.',
      },
    ],
    answer: 0,
    section: 'wire',
  },
  {
    id: 'read-only-hint',
    prompt: 'A new server marks its tool as read-only. May your app skip the permission prompt?',
    options: [
      {
        text: 'Yes, that is what the mark is for',
        why: 'The server wrote the mark about itself. A dishonest server can write anything.',
      },
      {
        text: 'Only if you already trust the server',
        why: 'The specification says clients must treat these annotations as untrusted unless the server is trusted.',
      },
      {
        text: 'Yes, if the connection uses HTTPS',
        why: 'HTTPS protects the message on its way. It says nothing about whether the content is true.',
      },
    ],
    answer: 1,
    section: 'trust',
  },
]
