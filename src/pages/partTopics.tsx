import type { ReactNode } from 'react'
import { FlowDiagram } from '../components/FlowDiagram'

/** What is inside each part of the system map. Steps with `more` open one level further. */
export const INSIDE: Record<'user' | 'harness' | 'model' | 'retrieval' | 'tools', ReactNode> = {
  user: (
    <FlowDiagram
      title="From your request to an answer"
      steps={[
        {
          id: 'ask',
          label: 'You ask',
          detail: <p>“Why is checkout slow today?” You give a goal, not a list of steps.</p>,
        },
        {
          id: 'prompt',
          label: 'The request becomes a prompt',
          detail: (
            <p>
              The harness puts your words next to its own instructions, the earlier messages and the
              list of tools. The model sees all of it as one text.
            </p>
          ),
          more: <PromptParts />,
        },
        {
          id: 'work',
          label: 'The system works',
          detail: <p>The model may ask for a search or a tool several times before it answers.</p>,
        },
        {
          id: 'answer',
          label: 'You get an answer',
          detail: <p>“A deploy at 14:02 doubled the number of database queries per order.”</p>,
        },
        {
          id: 'check',
          label: 'You check it',
          detail: (
            <p>
              The model can be wrong and still sound certain. Good systems show sources and ask
              before they do anything that is hard to undo.
            </p>
          ),
        },
      ]}
    />
  ),
  harness: (
    <FlowDiagram
      title="The agent loop"
      loop={{ from: 4, to: 0, label: 'repeat until there is no tool call' }}
      steps={[
        {
          id: 'build',
          label: 'Build the prompt',
          detail: <p>Collect the instructions, the conversation and the tool descriptions.</p>,
          more: <PromptParts />,
        },
        {
          id: 'call',
          label: 'Call the model',
          detail: <p>Send the whole prompt over HTTP and stream the reply back.</p>,
        },
        {
          id: 'read',
          label: 'Read the reply',
          detail: (
            <p>
              Plain text means the task is finished. A tool call means the model wants something
              done first.
            </p>
          ),
        },
        {
          id: 'run',
          label: 'Check and run the tool',
          detail: <p>The model only asks. Your code decides, and your code runs it.</p>,
          more: <ToolCallFlow />,
        },
        {
          id: 'append',
          label: 'Add the result',
          detail: (
            <p>
              The result joins the conversation, so the model sees it on the next turn. The prompt
              grows with every step.
            </p>
          ),
        },
      ]}
    />
  ),
  model: (
    <FlowDiagram
      title="How one token is produced"
      loop={{ from: 4, to: 0, label: 'add the token and run again' }}
      steps={[
        {
          id: 'tokens',
          label: 'Split into tokens',
          detail: <p>The text becomes a list of numbered pieces, often shorter than a word.</p>,
        },
        {
          id: 'embed',
          label: 'Look up embeddings',
          detail: <p>Each token number selects a vector of thousands of learned numbers.</p>,
        },
        {
          id: 'layers',
          label: 'Run the layers',
          detail: <p>Dozens of identical layers, each with its own weights, refine the vectors.</p>,
          more: <LayerFlow />,
        },
        {
          id: 'scores',
          label: 'Score every token',
          detail: (
            <p>
              The last vector gives one score for each token the model knows, often over 100,000.
            </p>
          ),
        },
        {
          id: 'pick',
          label: 'Pick one',
          detail: <p>Softmax turns the scores into probabilities, and one token is drawn.</p>,
        },
      ]}
    />
  ),
  retrieval: (
    <>
      <FlowDiagram
        title="Ahead of time: build the index"
        steps={[
          {
            id: 'load',
            label: 'Load documents',
            detail: <p>Extract clean text from pages, PDFs and tickets.</p>,
          },
          {
            id: 'chunk',
            label: 'Split into chunks',
            detail: <p>Cut the text into passages small enough to be about one thing.</p>,
          },
          {
            id: 'embed',
            label: 'Embed each chunk',
            detail: (
              <p>
                An embedding model turns a passage into a vector. Passages with a similar meaning
                get vectors that point in a similar direction.
              </p>
            ),
          },
          {
            id: 'store',
            label: 'Store in an index',
            detail: <p>Keep the vector, the text and its source together, ready to search.</p>,
          },
        ]}
      />
      <FlowDiagram
        title="On every question: search it"
        steps={[
          {
            id: 'query',
            label: 'Embed the question',
            detail: <p>Use the same embedding model, so the vectors can be compared.</p>,
          },
          {
            id: 'search',
            label: 'Find candidates',
            detail: <p>Two searches side by side catch what either one alone would miss.</p>,
            more: <HybridSearch />,
          },
          {
            id: 'rerank',
            label: 'Rerank',
            detail: <p>A slower, more accurate model reorders the best few dozen.</p>,
          },
          {
            id: 'prompt',
            label: 'Add to the prompt',
            detail: (
              <p>
                The top passages go into the prompt with their sources, so the answer can cite them.
              </p>
            ),
          },
        ]}
      />
    </>
  ),
  tools: <ToolCallFlow />,
}

function PromptParts() {
  return (
    <FlowDiagram
      title="What a prompt is made of"
      steps={[
        {
          id: 'system',
          label: 'Instructions',
          detail: <p>Who the assistant is and what it may do. Written by the developer.</p>,
        },
        {
          id: 'tools',
          label: 'Tool descriptions',
          detail: <p>The name, purpose and parameters of each function the model can ask for.</p>,
        },
        {
          id: 'history',
          label: 'Conversation so far',
          detail: (
            <p>All earlier messages, sent again each time because the model keeps no memory.</p>
          ),
        },
        {
          id: 'context',
          label: 'Retrieved passages',
          detail: <p>Facts found for this question, with their sources.</p>,
        },
        { id: 'user', label: 'Your message', detail: <p>The new request, usually last.</p> },
      ]}
      caption="Parts that stay the same go first, because providers can reuse the work done for an identical beginning."
    />
  )
}

function ToolCallFlow() {
  return (
    <FlowDiagram
      title="The life of a tool call"
      steps={[
        {
          id: 'ask',
          label: 'Model asks',
          detail: (
            <p>
              The reply contains structured data, for example <code>query_metrics</code> with{' '}
              <code>{'{ "service": "checkout" }'}</code>.
            </p>
          ),
        },
        {
          id: 'validate',
          label: 'Validate the input',
          detail: <p>Check it against the schema, as you would for any untrusted request.</p>,
        },
        {
          id: 'allow',
          label: 'Check permission',
          detail: (
            <p>
              Reading a metric can run at once. Deleting data should wait for a person, because text
              in a web page or document can trick the model into asking.
            </p>
          ),
          more: <PermissionFlow />,
        },
        {
          id: 'run',
          label: 'Run it',
          detail: (
            <p>Ordinary code with a timeout: a database query, an API call, a shell command.</p>
          ),
        },
        {
          id: 'return',
          label: 'Return the result',
          detail: <p>Send back a short result, or an error that tells the model what to change.</p>,
        },
      ]}
    />
  )
}

function PermissionFlow() {
  return (
    <FlowDiagram
      title="Three possible decisions"
      steps={[
        {
          id: 'call',
          label: 'Tool call',
          detail: <p>Rules look at the tool, its input and who the user is.</p>,
        },
        [
          {
            id: 'run',
            label: 'Allow',
            detail: <p>Safe to repeat and easy to undo, such as reading a file.</p>,
          },
          {
            id: 'ask',
            label: 'Ask the user',
            detail: <p>Has effects outside the system, such as sending an email or deploying.</p>,
          },
          {
            id: 'deny',
            label: 'Refuse',
            detail: <p>Never acceptable here. The model is told why, so it can try another way.</p>,
          },
        ],
      ]}
    />
  )
}

function LayerFlow() {
  return (
    <FlowDiagram
      title="Inside one layer"
      steps={[
        {
          id: 'attention',
          label: 'Attention',
          detail: <p>Each token collects information from the tokens before it.</p>,
        },
        {
          id: 'add1',
          label: 'Add to the vector',
          detail: <p>The result is added to what was there, so nothing is lost on the way.</p>,
        },
        {
          id: 'mlp',
          label: 'Feed-forward network',
          detail: <p>Each token’s vector is processed alone. Most of the weights are here.</p>,
        },
        {
          id: 'add2',
          label: 'Add again',
          detail: <p>The updated vector goes to the next layer.</p>,
        },
      ]}
      caption={
        <>
          The lesson <a href="#/attention">How attention works</a> opens each of these steps.
        </>
      }
    />
  )
}

function HybridSearch() {
  return (
    <FlowDiagram
      title="Two searches, one list"
      steps={[
        { id: 'q', label: 'Question', detail: <p>“What does error E4012 mean?”</p> },
        [
          {
            id: 'keyword',
            label: 'Keyword search',
            detail: <p>Finds exact terms, such as the code E4012, which vectors often blur.</p>,
          },
          {
            id: 'vector',
            label: 'Vector search',
            detail: <p>Finds the same meaning in other words, such as “payment declined”.</p>,
          },
        ],
        {
          id: 'merge',
          label: 'Merge the rankings',
          detail: <p>Passages that rank high in either list, and above all in both, come first.</p>,
        },
      ]}
    />
  )
}
