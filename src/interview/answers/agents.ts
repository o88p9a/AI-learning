import type { Answer } from '../types'

export const AGENTS = {
  'agent-or-workflow': {
    points: {
      who: 'In a workflow, your code fixes the steps. In an agent, the model chooses the next one.',
      simple: 'You start with the simplest thing that works, often a single call or a workflow.',
      when: 'An agent fits when the path cannot be known in advance.',
      conditions: 'It also needs a way to check the result, and mistakes that can be undone.',
    },
    answer: [
      'The difference is who decides what happens next. In a workflow, I wrote the steps: extract, check, save. A model does some of the work, but the path is fixed in code. In an agent, the model looks at the result of each step and picks the next one itself.',
      'So I ask whether I can draw the path in advance. For reading invoices I can, so it’s a workflow: cheaper, faster, and easy to test, because it does the same thing each time. For “find out why this build fails” I can’t, since the second step depends on what the first one shows. That’s a case for an agent.',
      'Two more conditions matter to me. The result has to be checkable, for example by running tests. And a mistake has to be cheap or reversible, because an agent will make some. If those don’t hold, I would limit what it may do, or keep a person in between. In practice many good systems are mixed: a fixed workflow with an agent inside the one step that is really open.',
    ],
    followUps: [
      {
        ask: 'Can you name some workflow patterns?',
        answer: 'Chaining steps, routing a request to the right handler, running parts in parallel, having one model hand out work and collect the results, and having one model write while another reviews.',
      },
      {
        ask: 'Your team wants an agent because it sounds modern. What do you say?',
        answer: 'I would propose building the simple version first and measuring where it fails. If the failures are really about steps we could not foresee, we have a reason for an agent, and a test set to judge it with.',
      },
    ],
    mistakes: [
      'Calling anything with a language model in it an agent.',
      'Choosing an agent for a task whose steps are always the same.',
    ],
    learn: 'agents/spectrum',
  },
  'tool-call': {
    points: {
      describe: 'You send the model a list of tools, each with a name, a description and the shape of its input.',
      request: 'The model replies with a tool name and arguments. That is only a message.',
      run: 'Your code checks it, runs the function, and sends the result back.',
      continue: 'The model reads the result, then answers or asks for another tool.',
    },
    answer: [
      'The model doesn’t run anything. It can only write, so a tool call is a message in an agreed format.',
      'With the request, I send descriptions of the tools: a name, what it does, and a schema for the input. If the model decides it needs one, it replies not with an answer but with something like “get_order, order id 1042”. My code receives that, checks that it’s valid and allowed, calls the real function, and adds the result to the conversation. Then I call the model again. It reads the result, and either answers the user or asks for the next tool.',
      'That split is important, because it means my code is in control. The arguments are untrusted input, just like a form sent by a browser. The model may have made up an order number, or been influenced by text in a document. So the checks, the permissions and the time limits belong in my code, not in the prompt.',
    ],
    followUps: [
      {
        ask: 'How does the model know how to do this?',
        answer: 'It was trained on conversations with tool calls. The API puts the tool descriptions into the prompt in the format from training, and turns the model’s output back into a structured call.',
      },
      {
        ask: 'It asks for three tools at once. What do you do?',
        answer: 'If they do not depend on each other and only read, I run them in parallel and return all the results together, each with the id of its call. Writes I run one after the other.',
      },
    ],
    mistakes: [
      'Saying that the model executes the function or connects to the API.',
      'Passing the arguments on without checking them.',
    ],
    learn: 'agent-tools/contract',
  },
  'loop-end': {
    points: {
      loop: 'Call the model, run the tools it asks for, add the results, and call it again.',
      natural: 'It ends normally when the model answers without asking for a tool.',
      limits: 'Your code sets hard limits: turns, time, tokens or money.',
      stuck: 'It notices when a run is stuck, and says clearly why it ended.',
    },
    answer: [
      'The loop is short. I send the conversation to the model. If it asks for tools, my code runs them, adds the results to the conversation, and calls the model again. If it replies without asking for a tool, that’s normally the end, and the reply is the answer.',
      'I can’t rely on that alone, because the model can fail in both directions. It can go on forever, for example by repeating a call that keeps failing. So there are hard limits in code: a maximum number of turns, a time limit, and a budget. I also look for repetition. The same call with the same arguments three times in a row is a sign that it’s stuck.',
      'It can also stop too early and claim that it’s finished. Where I can, I check that in code. A coding agent isn’t done because it says so, but when the tests pass. If they don’t, the harness sends the failure back and the loop continues. And when a limit ends the run, I say that openly, keep what was done so far, and let a person continue.',
    ],
    followUps: [
      {
        ask: 'How would you choose the maximum number of turns?',
        answer: 'I look at successful runs, and set the limit well above what they normally need. Then I watch how often it is hit. If that happens often, the task is too large or a tool is not working well.',
      },
      {
        ask: 'What does the user see when the budget runs out?',
        answer: 'What was finished, what is missing, and a way to continue. A partial result without that note looks complete and is worse than an error.',
      },
    ],
    mistakes: [
      'Trusting the model to decide when it is done, with no limit in code.',
      'Returning the last output after a limit is reached, as if the task had succeeded.',
    ],
    learn: 'agents/stop',
  },
  'tool-design': {
    points: {
      describe: 'A clear name and a description that says when to use it, and when not to.',
      task: 'It matches a task, not every single endpoint of an API.',
      input: 'Few, obvious inputs that make mistakes hard, such as fixed choices.',
      output: 'Short results with what the next step needs, and errors that say how to fix the call.',
    },
    answer: [
      'The model only knows what I tell it about a tool, so I write the definition as I would for a new colleague. The name says what it does. The description says when to use it, what it returns, and when to use something else. If two tools sound alike, the model will mix them up.',
      'I also don’t copy an API one to one. If the agent has to list users, then list events, then create an event, that’s three chances to go wrong. One tool called “schedule meeting” that does all of it is better. Fewer tools also take less space in the prompt.',
      'For the inputs, I make mistakes difficult: fixed choices instead of free text, a clear date format, few optional fields. For the output, I return what’s useful for the next decision, not 500 lines of JSON, and I say when something was cut off. Errors should tell the model what to change. Then I test it. I run real tasks, read where the agent hesitated or misused a tool, and improve the description. Small changes in wording can make a big difference.',
    ],
    followUps: [
      {
        ask: 'You have 80 tools. What now?',
        answer: 'I would first merge or remove the ones that are hardly used. Then I would load only those that fit the task, or give the model a way to search for tools, so that not every definition is in every prompt.',
      },
      {
        ask: 'How do you make a tool that changes data safe to repeat?',
        answer: 'I give each intended action its own key. If the same key comes twice, the tool returns the first result and does nothing again. A retry then cannot send a payment twice.',
      },
    ],
    mistakes: [
      'Wrapping every endpoint of an API as its own tool.',
      'Returning raw responses that fill the context window.',
    ],
    learn: 'agent-tools/definition',
  },
  'tool-failure': {
    points: {
      back: 'The error goes back to the model as a result, so that it can react.',
      useful: 'The message says what went wrong and what would work.',
      retry: 'Your code retries brief outages itself, with a limit. The model fixes wrong arguments.',
      unknown: 'After a timeout on a write, you check what happened before trying again.',
    },
    answer: [
      'It shouldn’t crash the run. I return the error to the model as the result of its call, and in most cases it can work with that. The message is what matters. “Error 400” doesn’t help. “order_id must be a number, such as 1042. You sent #A1042” lets it correct itself in the next turn.',
      'I separate the kinds of failure. If a service was briefly unavailable, my code retries with a growing delay, without spending a model call on it. If the arguments are wrong, the model has to fix them. If permission is missing, retrying is pointless, so the message says so and the agent looks for another way or asks the user.',
      'The dangerous case is a write that timed out. The payment may have gone through or not. Blind retries can do it twice. So writing tools take a unique key per action, or I look up the state first. And there’s a limit: if the same call keeps failing, the run stops and reports that honestly. What I don’t want is an agent that glides over the failure and tells the user that all went well.',
    ],
    followUps: [
      {
        ask: 'Would you show the model a full stack trace?',
        answer: 'Usually not. It is long, and may contain internal details or secrets. I return a short, useful message and log the full trace with an id for the developers.',
      },
      {
        ask: 'How do you test this behaviour?',
        answer: 'I make tools fail on purpose in the test environment: timeouts, wrong formats, missing rights. Then I check that the agent recovers, or stops and says clearly what is missing.',
      },
    ],
    mistakes: [
      'Retrying a write after a timeout, without knowing whether it already worked.',
      'Letting an exception end the whole run.',
    ],
    learn: 'agent-tools/errors',
  },
  mcp: {
    points: {
      problem: 'Without a standard, every app needs its own adapter for every service.',
      how: 'A server describes its tools in a common format, and any app that speaks MCP can use them.',
      not: 'It does not make the model choose better, and it does not replace tool calling.',
      trust: 'It does not make a server trustworthy. What it returns enters your prompt.',
    },
    answer: [
      'MCP standardises how AI applications connect to tools and data. Without it, four apps and five services need up to twenty adapters. With it, each side implements the protocol once, so it’s nine. The Language Server Protocol did the same for editors and programming languages.',
      'In technical terms, the messages are JSON-RPC. The app asks a server for its list of tools, shows them to its model, and when the model picks one, the app calls it on the server. Servers can also offer data and prompt templates. The specification changed quite a bit in July 2026: there are no sessions any more, and each request carries what the server needs. That makes it easier to run behind a normal load balancer.',
      'What it doesn’t solve is quality and trust. A badly described tool is just as confusing over MCP. Connect ten servers, and their definitions crowd the context. And a server is somebody else’s code: its descriptions and results go into my prompt, and it acts with the access I gave it. So I treat it like installing a package. For one app and one internal function, I’d skip MCP and call the function directly.',
    ],
    followUps: [
      {
        ask: 'What would you check before connecting someone else’s server?',
        answer: 'Who runs it, which access it wants, what its tool descriptions say, and whether they can change later without me noticing. I would pin the version, give it the smallest possible rights, and require approval for tools that write.',
      },
      {
        ask: 'What did removing sessions change for server authors?',
        answer: 'Any copy of the server can answer any request, so there is no need to route a client to the same machine. State that must last has to be passed as an explicit id, such as the id of a basket.',
      },
    ],
    mistakes: [
      'Describing MCP as a kind of agent, or as a replacement for APIs.',
      'Saying that it makes tools secure.',
    ],
    learn: 'agent-mcp/why',
  },
  'full-window': {
    points: {
      clear: 'Clear old tool results first. They take the most space and can be fetched again.',
      summarise: 'Summarise the history, and keep goals, decisions, open points and file names.',
      outside: 'Keep notes and large data in files, and load only what is needed.',
      subagent: 'Give a large side job to a subagent, which returns a short report.',
    },
    answer: [
      'I’d act before it’s full, since quality tends to drop earlier than that. The cheapest step is to clear old tool results. In a long run they’re usually the biggest part, and a file the agent read an hour ago can simply be read again.',
      'If that isn’t enough, I summarise the older part of the conversation and continue with the summary. This loses details, so I say what has to survive: the goal, the user’s constraints, decisions and their reasons, what was tried and didn’t work, and what’s next. It also breaks the prompt cache, so I do it rarely and thoroughly.',
      'Better still is not filling the window in the first place. Tools return short results. Large outputs go to a file, and the agent gets the path. It keeps its plan and progress in a notes file, which survives any summary. And if a side job means reading 50 files to answer one question, a subagent does that in its own window and returns half a page. For very long tasks, I start a fresh session from the notes.',
    ],
    followUps: [
      {
        ask: 'How do you test that the summary kept enough?',
        answer: 'I take real long runs, summarise at some point, and check whether the agent can still finish. I also ask specific questions about earlier decisions, and compare the answers with the full history.',
      },
      {
        ask: 'Why not just use a model with a larger window?',
        answer: 'It delays the problem. Each turn sends the whole context, so cost and delay grow with it, and the model gets less reliable as the irrelevant part grows.',
      },
    ],
    mistakes: [
      'Dropping the oldest messages blindly. They often hold the task and its rules.',
      'Waiting until the request fails because the window is full.',
    ],
    learn: 'agent-context/full',
  },
  'agent-memory': {
    points: {
      outside: 'The model keeps nothing itself. Memory is text stored outside and put back into the prompt.',
      choose: 'You decide what is worth saving: preferences, decisions, facts that took effort to find.',
      recall: 'You decide how it comes back: a small part always, the rest when needed.',
      upkeep: 'You handle outdated entries, deletion, privacy and planted text.',
    },
    answer: [
      'The model doesn’t learn from a conversation. Its weights don’t change. So memory means that I store text somewhere and put it back into the context later.',
      'The simplest version often works well: a folder of short notes the agent can read and update, with an index that’s always loaded. The index tells it what exists, and it opens a note when that’s relevant. With thousands of entries I’d add search. I would save things that help next time, such as the user’s preferences, decisions and their reasons, or how to run the tests in this project. I wouldn’t save whole transcripts, or anything that can be looked up fresh.',
      'Then comes the hard part, which is upkeep. Notes go out of date and contradict each other, so a new fact should replace the old one, with a date and its source. Users need to be able to see and delete what’s stored, and one user’s memory must never reach another. There’s also a security side. If a manipulated web page gets a sentence saved, it comes back in each later session. So I limit what may be written from untrusted content.',
    ],
    followUps: [
      {
        ask: 'Would you use a vector database for this?',
        answer: 'Not at first. A few dozen short notes with a good index can be read directly, and people can check them. When there are too many to list, search by meaning and by keyword becomes useful.',
      },
      {
        ask: 'How do you know that the memory helps?',
        answer: 'I run the same tasks with and without it and compare success, corrections by the user, and cost. I also check for harm: cases where an old note led to a wrong action.',
      },
    ],
    mistakes: [
      'Suggesting that the model remembers by itself, or fine-tuning it after each chat.',
      'Storing everything and deleting nothing.',
    ],
    learn: 'agent-context/memory',
  },
  'several-agents': {
    points: {
      parallel: 'It helps when parts of the work are independent, or would overflow one window.',
      read: 'Reading in parallel is safe. Writing in parallel creates pieces that do not fit.',
      brief: 'Each worker knows only its brief, so the brief has to be complete.',
      price: 'It uses several times more tokens and is harder to debug.',
    },
    answer: [
      'My default is one agent. I’d add more for two reasons. Either the work splits into independent parts, such as researching ten companies, so parallel work saves time. Or a side job would fill the main window, such as searching a large codebase, and a subagent can do that and return a short report. “A team of specialists” isn’t a reason by itself, because one agent can take on different roles with different instructions.',
      'The shape that works best for me is one lead and several workers that only read. The lead splits the task, writes each brief, and puts the results together. Reading in parallel is harmless. Writing in parallel isn’t: two agents that build two halves of a feature make different assumptions, and the halves don’t fit. So one agent writes.',
      'The brief decides the result, because a worker sees nothing else. It has to contain the goal, the limits, where to look, and the format of the answer. And I’m honest about the price. It uses several times the tokens, and a failure is harder to trace. I’d compare it with a single agent on the same tasks and keep it only if the result or the time is clearly better.',
    ],
    followUps: [
      {
        ask: 'Two workers return contradicting results. What does the lead do?',
        answer: 'It should have the sources with each finding, so that it can check them itself or send one precise follow-up question. It should not pick one silently. If it stays open, that goes in the answer.',
      },
      {
        ask: 'When does a second agent as a reviewer help?',
        answer: 'When it has something to check against, such as tests, requirements or sources, and sees the result with a fresh window. Without clear criteria it tends to approve, or to find problems that do not matter.',
      },
    ],
    mistakes: [
      'Copying a company’s org chart, with a manager, a developer and a tester agent, for a task one agent can do.',
      'Letting several agents edit the same thing at the same time.',
    ],
    learn: 'agent-teams/writer',
  },
  harness: {
    points: {
      build: 'It assembles the input: instructions, tools, history, and what is relevant now.',
      check: 'It checks each requested tool call against rules and permissions, and asks a person if needed.',
      run: 'It runs the calls, in a sandbox and with time limits, and shortens the results.',
      record: 'It saves the state and a trace, checks the limits, and decides whether to continue.',
    },
    answer: [
      'The model takes text and returns text. The harness is everything else, and it runs each turn. First it builds the input: system instructions, tool definitions, the conversation so far, and maybe project notes. It keeps the start unchanged so that the prompt cache works, and shortens the history when it gets too long.',
      'Then it calls the model and handles the practical things: streaming, retries, an overloaded service. If the reply contains tool calls, it checks each one. Is the input valid? Is this allowed, forbidden, or something to ask the user about? Then it runs the call, often in a sandbox and with a timeout. It cuts a long result down, or writes it to a file, and adds it to the conversation.',
      'Finally it saves the state, so that a crash doesn’t lose the run, records a trace, and checks the limits on turns and cost. It’s also the place for rules that must always hold. If code has to be formatted after every edit, I attach that to the edit and don’t ask the model to remember it. The same model can perform quite differently in two harnesses, so I evaluate them together.',
    ],
    followUps: [
      {
        ask: 'Would you use a framework or write it yourself?',
        answer: 'The basic loop is small, and writing it once teaches you a lot. For permissions, sandboxing, resuming and tracing I would look at an existing SDK, as long as I can still see and change what is sent to the model.',
      },
      {
        ask: 'A better model comes out. What changes in the harness?',
        answer: 'Some parts exist only because the old model needed them, such as forced planning steps or reminders. I would remove them one at a time and measure. Permissions and limits stay.',
      },
    ],
    mistakes: [
      'Describing only the loop, with nothing about permissions, limits or saving.',
      'Putting rules that must always hold into the prompt instead of into code.',
    ],
    learn: 'agent-harness/turn',
  },
  'hours-long-run': {
    points: {
      errors: 'Small errors add up: at 95 percent per step, 20 steps succeed only about a third of the time.',
      check: 'So the work is checked after each piece, with tests or other hard evidence.',
      files: 'Progress lives in files, so a new session can continue from there.',
      recover: 'There are checkpoints to go back to, limits, and a point where it asks a person.',
    },
    answer: [
      'The core problem is that errors add up. If each step works 95 percent of the time, twenty steps in a row all work only about 36 percent of the time. So I can’t just let it run and look at the end. I need checks along the way that catch a mistake before the next steps build on it.',
      'I split the task into small pieces, each with a clear test of whether it’s done. For code: write a feature, run the tests, commit, go on. The check should be hard evidence, not the agent’s own opinion. The commits are also my checkpoints, so if something goes wrong, it returns to the last good state.',
      'The second problem is the context window, because hours of work don’t fit. So the progress lives in files: the plan, what’s done, what was tried and failed, and what comes next. Every new session starts by reading those and running the tests to see where things really stand. Around that I need state that survives a crash, limits on time and money, and a signal when there’s been no progress for a while. And before anything that can’t be undone, it stops and asks.',
    ],
    followUps: [
      {
        ask: 'What if the agent changes the tests so that they pass?',
        answer: 'That does happen. I keep the tests that decide outside its reach or make them read-only, run them in a clean environment, and flag every change to a test file for review.',
      },
      {
        ask: 'How would you show progress to the person who started it?',
        answer: 'A short list of finished and open pieces with evidence, such as passing tests, plus the time and money spent. A stream of every tool call is for debugging, not for them.',
      },
    ],
    mistakes: [
      'Answering only with “a larger context window” or “a better model”.',
      'Checking the result only once, at the end.',
    ],
    learn: 'agent-harness/long',
  },
} satisfies Record<string, Answer>
