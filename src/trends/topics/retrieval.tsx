import type { DrillTopic } from '../../components/drill/DrillDown'
import { CodeExample } from '../../components/CodeExample'
import { DiagramFigure } from '../../components/diagrams/DiagramFrame'
import { FlowDiagram } from '../../components/FlowDiagram'
import type { SearchResult } from '../data'
import { CASES } from './cases'
import { step } from './flow'

const GREP_FLOW = (
  <FlowDiagram
    title="Searching with grep, in a loop"
    example={CASES.grepLoop}
    steps={[
      step('guess', 'Guess a word', 'The model picks a term that the text probably contains.'),
      step(
        'grep',
        'Run grep',
        'Every line with exactly that text comes back. No index is needed.',
        <CodeExample
          title="A search tool for an agent"
          samples={[
            {
              language: 'TypeScript',
              code: `import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)

export async function grep(pattern: string, folder: string) {
  // An argument list, not a shell string: the pattern comes from a model.
  const args = ['--line-number', '--max-count', '20', '--', pattern, folder]
  try {
    const { stdout } = await run('rg', args)
    return stdout.slice(0, 8_000) // Protect the context window.
  } catch (error) {
    // ripgrep exits with 1 when nothing matches.
    if ((error as { code?: number }).code === 1) return 'No matches.'
    throw error
  }
}`,
            },
          ]}
        />,
      ),
      step('read', 'Read around it', 'The agent opens the best matches and reads the lines nearby.'),
      step('refine', 'Refine', 'It learns the words the text really uses, and searches again or answers.'),
    ]}
    loop={{ from: 3, to: 0, label: 'Better word' }}
  />
)

const INDEXING = (
  <FlowDiagram
    title="Building the index, ahead of time"
    example={CASES.indexing}
    steps={[
      step(
        'split',
        'Split',
        'Documents are cut into chunks of a few hundred tokens.',
        <p>
          Cut too small and a chunk loses its context. Cut too large and one vector has to stand for
          many ideas. Splitting at headings or functions usually beats a fixed size.
        </p>,
      ),
      step('embed', 'Embed', 'A model turns each chunk into a list of numbers. Similar meanings give similar lists.'),
      step('store', 'Store', 'The lists go into an index that finds near neighbors fast.'),
      step('refresh', 'Refresh', 'When a document changes, its chunks must be embedded again. A stale index returns old answers.'),
    ]}
  />
)

const VECTOR_FLOW = (
  <FlowDiagram
    title="Searching by meaning"
    example={CASES.vectorSearch}
    steps={[
      step('index', 'Index', 'Built before the first question.', INDEXING),
      step('query', 'Embed the question', 'The question becomes a list of numbers from the same model.'),
      step('near', 'Find the nearest', 'The index returns the closest chunks, even if they share no word with the question.'),
      step('rerank', 'Rerank', 'Optional. A slower model reads question and chunk together and sorts them again.'),
      step('prompt', 'Add to the prompt', 'The best chunks go to the model.'),
    ]}
  />
)

export function searchTopic(result: SearchResult): DrillTopic {
  const rows = [
    { name: 'Grep, in the prompt', value: result.grep.inline, role: 'query' },
    { name: 'Vector, in the prompt', value: result.vector.inline, role: 'key' },
    { name: 'Grep, in a file', value: result.grep.file, role: 'query' },
    { name: 'Vector, in a file', value: result.vector.file, role: 'key' },
  ]
  return {
    title: `${result.model} in ${result.harness}`,
    content: (
      <>
        <DiagramFigure title="The same questions, four ways to search" example={CASES.searchCompare}>
          <table className="bars">
            <caption>Questions answered correctly</caption>
            <tbody>
              {rows.map(({ name, value, role }) => (
                <tr key={name} className={role}>
                  <th scope="row">{name}</th>
                  <td>
                    <span className="bar-track">
                      <span className="bar role" style={{ width: `${value * 0.7}%` }} />
                      {value}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <figcaption>
            Same model, same questions. Only the search method and the way results arrive change.
          </figcaption>
        </DiagramFigure>
        <p>
          The harness, here {result.harness}, decides which tools the model gets, how they are
          described and how results come back. Open the steps to see how the two methods differ.
        </p>
        {GREP_FLOW}
        {VECTOR_FLOW}
        <p>
          They fail in opposite ways. Grep misses “sign-in” when the text says “login”. Vector search
          misses exact codes such as E4417, which look alike to it. Many systems run both.
        </p>
      </>
    ),
  }
}
