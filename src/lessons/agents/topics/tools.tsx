import { CASES } from './cases/tools'
import type { Topic } from '.'
import { Picture } from './Picture'

export const TOOLS: Record<string, Topic> = {
  'tool-definition': {
    title: 'A tool definition',
    content: () => (
      <>
        <p>
          What the model knows about a tool: a name, a description and a schema for the input. It
          never sees your code, so the description has to say everything, including when not to use
          it.
        </p>
        <pre className="payload">{`{
  "name": "get_order",
  "description": "Status, date and price of one order.
    Use search_orders if you have no order number.",
  "input_schema": {
    "type": "object",
    "properties": { "order_id": { "type": "string" } },
    "required": ["order_id"]
  }
}`}</pre>
        <p>
          All definitions are sent with every call. Fifty large ones can fill tens of thousands of
          tokens.
        </p>
      </>
    ),
  },
  'tool-request': {
    title: 'A tool request',
    content: () => (
      <>
        <p>
          The model writes the name of a tool and its input as structured text. Nothing has happened
          yet. It is a wish that your code may grant or refuse.
        </p>
        <pre className="payload">{`{
  "type": "tool_use",
  "id": "toolu_01",
  "name": "get_order",
  "input": { "order_id": "1042" }
}`}</pre>
        <Picture
          title="From wish to action"
          example={CASES.wish}
          rows={[
            [['Tool request', 'model']],
            [['Does the tool exist?', 'code', 'exists']],
            [['Is the input valid?', 'code', 'schema']],
            [['Is it allowed?', 'code', 'permission']],
            [['Run it', 'world', 'tool']],
          ]}
        />
      </>
    ),
  },
  exists: {
    title: 'Does the tool exist?',
    content: () => (
      <>
        <p>
          Now and then a model asks for a tool it was never given, often with a name that sounds
          right. Look the name up in your own list and never build a function call from the text.
        </p>
        <p>
          Answer with the names that do exist. The model usually picks the correct one next time.
        </p>
        <pre className="payload">{`Unknown tool "find_order".
Available: get_order, search_orders, refund_order.`}</pre>
      </>
    ),
  },
  schema: {
    title: 'Is the input valid?',
    content: () => (
      <>
        <p>
          Compare the input with the schema: are all fields there, with the right types? Some
          providers can guarantee this with a strict mode, which only lets the model write tokens
          that fit the schema.
        </p>
        <p>
          The schema cannot check meaning. “order_id: 9999” has the right shape but may not exist,
          so the tool has to check that itself.
        </p>
        <Picture
          title="Shape first, then meaning"
          example={CASES.shape}
          rows={[
            [['{ "amount": "49" }', 'data', 'tool-request']],
            [['Shape: is it a number?', 'code', 'tool-definition']],
            [['Meaning: was that\nmuch paid?', 'code', 'tool']],
            [['Say what is wrong', 'data', 'tool-error']],
          ]}
        />
      </>
    ),
  },
  permission: {
    title: 'Is the call allowed?',
    content: () => (
      <>
        <p>
          Your code compares the call with a list of rules and gets one of three answers: allow, ask
          a person, or deny. When several rules match, the strictest one wins. When none matches,
          ask.
        </p>
        <Picture
          title="Three answers"
          example={CASES.answers}
          rows={[
            [['Tool request', 'data', 'tool-request']],
            [['Compare with the rules', 'code']],
            [
              ['Allow', 'code', 'sandbox'],
              ['Ask', 'person', 'approval-fatigue'],
              ['Deny', 'code', 'tool-error'],
            ],
          ]}
        />
        <p>
          Return a denial as a tool result. The model then knows that this way is closed and can
          look for another one, or explain why it cannot go on.
        </p>
      </>
    ),
  },
  'tool-result': {
    title: 'The tool result',
    content: () => (
      <>
        <p>
          Whatever the tool returns becomes text in the window, and it stays there for the rest of
          the run. So return what the next decision needs, and leave out the rest.
        </p>
        <Picture
          title="Make a large result small"
          example={CASES.shrink}
          rows={[
            [['2 MB log file', 'world', 'api']],
            [['Save it as a file', 'code', 'files']],
            [['Start, end and errors', 'code', 'clearing']],
            [['40 lines and a path', 'data', 'window']],
          ]}
        />
        <p>The path matters. If the model needs more, it can read exactly the part it wants.</p>
      </>
    ),
  },
  'tool-error': {
    title: 'An error the model can use',
    content: () => (
      <>
        <p>
          The model reads the error and tries again, so write it like a hint for a colleague. Say
          what was wrong, what would be right, and perhaps which tool to use instead.
        </p>
        <Picture
          title="Two errors, two outcomes"
          example={CASES.twoErrors}
          rows={[
            [
              ['“Error 400”', 'data', 'api'],
              ['“Use\nYYYY-MM-DD”', 'data', 'tool-definition'],
            ],
            [
              ['Tries the\nsame again', 'model', 'stuck'],
              ['Sends\n2026-05-03', 'model', 'tool-request'],
            ],
          ]}
        />
        <p>
          Leave out stack traces and internal addresses. They cost tokens and may end up in a reply.
        </p>
      </>
    ),
  },
  api: {
    title: 'The system behind the tool',
    content: () => (
      <>
        <p>
          A database, a shop system, a payment service. It was built for programs, and it knows
          nothing about agents. Your tool translates between the two.
        </p>
        <Picture
          title="What the tool adds"
          example={CASES.adds}
          rows={[
            [['Model’s request', 'model', 'tool-request']],
            [['Add the credentials', 'code', 'credentials']],
            [['Call with a time limit', 'code', 'timeout']],
            [['The service', 'world']],
            [['Pick the useful fields', 'code', 'tool-result']],
          ]}
        />
        <p>
          Agents call more often than people do. Expect bursts of requests, and respect the limits
          of the service.
        </p>
      </>
    ),
  },
  'mcp-host': {
    title: 'The host',
    content: () => (
      <>
        <p>
          The application the person uses, for example a chat app or an editor. It contains the
          agent loop, and it opens one client for each MCP server.
        </p>
        <p>
          The host decides which servers may connect, which tools the model gets to see, and when a
          person has to agree. The protocol leaves all of this to you.
        </p>
        <Picture
          title="Inside a host"
          example={CASES.host}
          rows={[
            [['Agent loop', 'code', 'agent-loop']],
            [
              ['Client 1', 'code', 'mcp-client'],
              ['Client 2', 'code', 'mcp-client'],
            ],
            [
              ['File server', 'world', 'mcp-local'],
              ['Issue tracker', 'world', 'mcp-remote'],
            ],
          ]}
        />
      </>
    ),
  },
  'mcp-client': {
    title: 'The client',
    content: () => (
      <>
        <p>
          A small part of the host that speaks MCP with one server. It asks which tools exist,
          passes calls on, and hands the results back to the loop.
        </p>
        <pre className="payload">{`{ "jsonrpc": "2.0", "id": 2,
  "method": "tools/call",
  "params": {
    "name": "create_issue",
    "arguments": { "title": "Login fails" }
  } }`}</pre>
        <p>
          The model does not know that MCP exists. The client turns the server’s list into ordinary
          tool definitions.
        </p>
      </>
    ),
  },
  'mcp-server': {
    title: 'The server',
    content: () => (
      <>
        <p>
          A program that offers tools through MCP. It can also offer resources, which are data the
          host may load, and prompts, which are templates a person can choose.
        </p>
        <Picture
          title="What a server offers"
          example={CASES.offers}
          rows={[
            [['MCP server', 'world']],
            [
              ['Tools\nmodel picks', 'model', 'tool'],
              ['Resources\nhost picks', 'code', 'documents'],
              ['Prompts\nyou pick', 'person', 'person'],
            ],
          ]}
        />
        <p>
          Treat a server from the internet like any package you install. It runs code, and its tool
          descriptions go straight into your model’s window.
        </p>
      </>
    ),
  },
  'mcp-local': {
    title: 'A server on your computer',
    content: () => (
      <>
        <p>
          The host starts it as a child process and talks to it through standard input and output.
          No network, no login. It suits files, local databases and developer tools.
        </p>
        <pre className="payload">{`{ "mcpServers": {
    "files": {
      "command": "npx",
      "args": ["-y",
        "@modelcontextprotocol/server-filesystem",
        "/home/me/project"]
    } } }`}</pre>
        <p>It runs with your rights. A malicious one can read whatever you can read.</p>
      </>
    ),
  },
  'mcp-remote': {
    title: 'A server on the internet',
    content: () => (
      <>
        <p>
          It is reached over HTTP and serves many users, so it has to know who is asking. MCP uses
          OAuth for this: you log in once in the browser and the client receives a token.
        </p>
        <Picture
          title="The first connection"
          example={CASES.login}
          rows={[
            [['Client calls the server', 'code', 'mcp-client']],
            [['401: log in first', 'world', 'mcp-server']],
            [['You agree in\nthe browser', 'person', 'person']],
            [['Client gets a token', 'data', 'credentials']],
            [['Calls carry the token', 'code', 'mcp-client']],
          ]}
        />
      </>
    ),
  },
  'mcp-session': {
    title: 'A server that remembers clients',
    content: () => (
      <>
        <p>
          In earlier versions of MCP, a client first opened a session and sent its id with every
          request. The server kept the state of that session in its own memory.
        </p>
        <p>
          With several copies of a server behind a load balancer, the next request may reach a copy
          that has never heard of the session. The specification of July 2026 therefore removed
          sessions, and each request now carries everything it needs.
        </p>
      </>
    ),
  },
  balancer: {
    title: 'The load balancer',
    content: () => (
      <>
        <p>
          It spreads requests over several copies of a server. If any copy can answer any request,
          you can add, restart or remove copies at any time.
        </p>
        <Picture
          title="Any copy will do"
          example={CASES.copies}
          rows={[
            [
              ['Request 1', 'code', 'mcp-client'],
              ['Request 2', 'code', 'mcp-client'],
            ],
            [['Load balancer', 'code']],
            [
              ['Copy A', 'world', 'mcp-server'],
              ['Copy B', 'world', 'mcp-server'],
            ],
          ]}
        />
      </>
    ),
  },
  handle: {
    title: 'State with a name',
    content: () => (
      <>
        <p>
          A server may still need to remember something, such as a shopping basket. It stores the
          basket in a database and returns its id. The model passes the id along in the next call.
        </p>
        <pre className="payload">{`create_basket()            → { "basket_id": "b_19" }
add_item("b_19", "shoes")  → ok
checkout("b_19")           → order 1042`}</pre>
        <p>
          The state is now visible in the conversation. Check that the basket belongs to the caller,
          because an id can be guessed or copied.
        </p>
      </>
    ),
  },
  files: {
    title: 'Files',
    content: () => (
      <>
        <p>
          The simplest place for anything that does not fit in the window. The agent writes a file,
          remembers the path, and reads the part it needs later.
        </p>
        <Picture
          title="Files as a second desk"
          example={CASES.desk}
          rows={[
            [['Agent', 'model', 'model']],
            [
              ['Notes', 'data', 'progress-log'],
              ['Results', 'data', 'tool-result'],
              ['Memory', 'data', 'memory'],
            ],
          ]}
        />
        <p>Files also survive a crash, and a person can open them and see what the agent knows.</p>
      </>
    ),
  },
}
