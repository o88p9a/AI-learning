import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { Flow, LessonLink } from '../ui'
import bpePy from './bpe.py?raw'
import bpeTs from './bpe.ts?raw'
import { CASES } from './cases'
import {
  CostFigure,
  DigitsFigure,
  LanguageFigure,
  LettersFigure,
  MergeFigure,
  SpecialFigure,
  SplitFigure,
} from './figures'
import { QUESTIONS } from './questions'

export default function Tokens() {
  return (
    <LessonPage
      id="tokens"
      hero={
        <>
          <p>
            A model never sees letters or words. It sees a list of numbers, one for each token. Select
            a piece to see its number, then switch to the older tokenizer.
          </p>
          <SplitFigure />
        </>
      }
      tldr={
        <>
          A token is a piece of text from a fixed list: a whole word, part of a word, or punctuation.
          Prices, limits and speed are all counted in tokens.
        </>
      }
      example={<>“ server” is one token. “Kubernetes” is two: “K” and “ubernetes”.</>}
      questions={QUESTIONS}
    >
      <Section
        id="split"
        tldr={
          <>
            The tokenizer turns text into token numbers before the model runs, and turns numbers back
            into text afterwards. It is ordinary code, separate from the model.
          </>
        }
        example={
          <>
            “The server” becomes 976 and 6017 for GPT-4o, and 464 and 4382 for GPT-2. The numbers only
            mean something to the matching model.
          </>
        }
        figures={
          <Flow
            title="There and back"
            example={CASES.thereAndBack}
            steps={[
              ['“The server”', 'A normal string from your request.', 'Capitals, spaces and line breaks all count. “the server” and “The server” give different numbers.', { in: 'What someone typed', out: 'A string' }],
              ['“The” “ server”', 'Split using a fixed list of learned merge rules. Same input, same tokens, every time.', 'First a pattern cuts the text into words, numbers and punctuation. Then the merge rules join characters inside each piece. A token therefore almost never spans two words.', { in: 'A string', out: 'Pieces from the vocabulary', risk: 'rare names and other languages break into many small pieces' }],
              ['976, 6017', 'Each piece is replaced by its position in the vocabulary, which has about 200,000 entries here.', 'The vocabulary is a file that ships with the model. The order says little: earlier entries were merged earlier, so they tend to be more frequent.', { in: 'Pieces', out: 'Their numbers in the list', risk: 'you use the numbers of one model with another' }],
              ['Model', <p key="d">Uses each number to look up a row of learned values. <LessonLink id="embeddings">That row is the embedding.</LessonLink></p>, <p key="m">From here on, the model works only with those values. <LessonLink id="transformer">Follow them through the layers.</LessonLink></p>, { in: 'Numbers', out: 'A probability for each entry of the list', cost: 'One pass per new token' }],
              ['Next id', 'The model picks another number from the same list.', <p key="m">It gives every entry a probability, then one is drawn. <LessonLink id="sampling">See how one is chosen.</LessonLink></p>, { in: 'Probabilities', out: 'One number' }],
              ['“ is”', 'The tokenizer turns it back into text. An emoji can span several tokens, so when you stream, wait until the bytes form a whole character.', 'In JavaScript, new TextDecoder().decode(bytes, { stream: true }) holds back an incomplete character until the rest arrives. Hosted APIs already do this for you.', { in: 'A number', out: 'Text to show', risk: 'half an emoji is shown as �' }],
            ]}
          />
        }
      >
        <p>
          Why not use words? There are too many, and new ones appear daily. Why not letters? Texts would
          be about four times as long, and every step costs time. Tokens are the compromise.
        </p>
        <p>
          For English, a token is about four characters, or three quarters of a word. Use the provider’s
          token counter when the number matters.
        </p>
      </Section>

      <Section
        id="merges"
        tldr={
          <>
            Start with single characters. Join the pair that appears together most often. Repeat
            thousands of times. Frequent words end up as one piece, and rare words stay in parts.
          </>
        }
        example={
          <>In “low low lower”, l and o always appear together, so “lo” becomes a piece. Then “low”.</>
        }
        figures={
          <>
            <MergeFigure />
            <CodeExample
              title="Byte-pair encoding"
              samples={[
                { language: 'TypeScript', code: bpeTs },
                { language: 'Python', code: bpePy },
              ]}
            />
            <Video
              id="zduSFxRajkE"
              title="Let’s build the GPT Tokenizer"
              author="Andrej Karpathy, 2 h 13 min"
              why="Builds the real thing step by step, and shows how many odd model behaviours start in the tokenizer."
            />
          </>
        }
      >
        <p>
          Real tokenizers start from bytes instead of characters, so any text can be encoded, including
          emoji and languages they never saw.
        </p>
        <p>
          Once the model is trained, its vocabulary is fixed. Swapping the tokenizer would change what
          every number means.
        </p>
      </Section>

      <Section
        id="letters"
        tldr={
          <>
            A token hides its spelling. Questions about letters, or about exact digits, ask the model
            about something it cannot see directly.
          </>
        }
        example={
          <>“strawberry” arrives as 302, 1618, 19772. None of those numbers contains an r.</>
        }
        figures={
          <>
            <LettersFigure />
            <DigitsFigure />
          </>
        }
      >
        <p>
          The same word also has different tokens with a space before it, or in capitals. The model has
          to learn that they mean the same thing.
        </p>
        <p>
          In practice, use code for counting, sorting, checksums and exact maths. Let the model decide
          when to call it.
        </p>
      </Section>

      <Section
        id="languages"
        tldr={
          <>
            Tokenizers favour the text they were built from, mostly English and code. Other languages
            can need more tokens for the same meaning.
          </>
        }
        example={
          <>
            The Hindi sentence below takes 62 tokens in the 2019 tokenizer and 14 in the 2024 one. The
            English one goes from 16 to 14.
          </>
        }
        figures={<LanguageFigure />}
      >
        <p>
          More tokens mean higher cost, slower replies and less room in the context window. Newer
          vocabularies are larger and more balanced, so the gap has shrunk.
        </p>
      </Section>

      <Section
        id="special"
        tldr={
          <>
            Some tokens are not text. They mark where a message starts, who is speaking, and where the
            reply ends.
          </>
        }
        example={
          <>
            The model stops because it produced an “end of message” token, the same way it produces any
            other token.
          </>
        }
        figures={<SpecialFigure />}
      >
        <p>
          You rarely write these yourself, because the API adds them. You do meet them when you run an
          open model: with the wrong chat template, a good model gives poor answers.
        </p>
      </Section>

      <Section
        id="cost"
        tldr={
          <>
            Input and output tokens have separate prices, and output usually costs several times more.
            Output length also decides most of the waiting time.
          </>
        }
        example={
          <>
            At $2 per million input tokens, a 3,000-token prompt costs $0.006. At 10,000 requests a day,
            that is $1,800 a month.
          </>
        }
        figures={<CostFigure />}
      >
        <p>
          Output costs more because it is made one token at a time, while the prompt is read in
          parallel. In a chat, the whole history is sent again each turn, so input often dominates.{' '}
          <LessonLink id="context-window">See why.</LessonLink>
        </p>
      </Section>
    </LessonPage>
  )
}
