import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { Flow, LessonLink, Source } from '../ui'
import { CASES } from './cases'
import chatPy from './chat.py?raw'
import chatTs from './chat.ts?raw'
import {
  AloneFigure,
  AssistantFigure,
  FileFigure,
  LearnedFigure,
  NextTokenFigure,
  RingsFigure,
} from './figures'
import { QUESTIONS } from './questions'

export default function WhatIsAnLlm() {
  return (
    <LessonPage
      id="what-is-an-llm"
      hero={
        <>
          <p>
            A large language model (LLM) is a program that reads some text and predicts what comes
            next. Try it: pick one of its predictions and watch the text grow.
          </p>
          <NextTokenFigure />
        </>
      }
      tldr={
        <>
          An LLM is a very large function. Text goes in, and a probability for every possible next
          piece of text comes out. Repeating that one step is how it writes answers, code and essays.
        </>
      }
      example={
        <>
          Your phone keyboard suggests the next word from the last few. An LLM does the same from
          thousands of words, and far better.
        </>
      }
      questions={QUESTIONS}
    >
      <Section
        id="next-token"
        tldr={
          <>
            The model outputs a list of probabilities, not a sentence. A small piece of ordinary code
            picks one entry, adds it to the text, and runs the model again.
          </>
        }
        example={
          <>
            “The cat sat on the” gives floor 8%, bed 7%, couch 5%. Pick “floor”, and the next input is
            “The cat sat on the floor”.
          </>
        }
        figures={
          <Flow
            title="The loop behind every reply"
            example={CASES.replyLoop}
            steps={[
              [
                'Text so far',
                'Your prompt, plus everything the model has written up to now.',
                <p key="more">
                  The model rereads all of it for each new token. In practice, servers keep earlier calculations so that only
                  the new token costs work. <LessonLink id="attention" section="cache">See how that cache works.</LessonLink>
                </p>,
                {
                  in: 'Prompt and reply up to now',
                  out: 'The same text, one token longer each round',
                  risk: 'the text is longer than the context window',
                },
              ],
              [
                'Split into tokens',
                'Text is cut into tokens: whole words, word parts or punctuation. Each has a number, because the model only works with numbers.',
                <p key="more">
                  “Kubernetes” becomes “K” and “ubernetes”, while “ server” is a single token.{' '}
                  <LessonLink id="tokens">Split a few texts yourself.</LessonLink>
                </p>,
                {
                  in: 'Text',
                  out: 'Token numbers',
                },
              ],
              [
                'Run the model',
                'One pass through billions of multiplications and additions.',
                <>
                  <Flow
                    title="Inside the model"
                    example={CASES.insideModel}
                    steps={[
                      ['Look up', 'Each token number selects a learned list of numbers, its embedding.'],
                      ['Attention', 'Each token collects information from the tokens before it.'],
                      ['Feed-forward', 'Each token is processed alone, using patterns learned in training.'],
                      ['Score', 'The last token’s numbers become one score per possible next token.'],
                    ]}
                    loop={{ from: 2, to: 1, label: 'repeated for every layer' }}
                  />
                  <p><LessonLink id="transformer">Go through the layers with real numbers.</LessonLink></p>
                </>,
                {
                  in: 'Token numbers',
                  out: 'One score for every token in the vocabulary',
                  cost: 'One full pass for each new token',
                },
              ],
              [
                'Probabilities',
                'One number for every token in the vocabulary. GPT-2 knows 50,257 tokens, and newer models know 100,000 or more.',
                'Most of them are close to zero, and all of them add up to 100%. A flat list means that many continuations fit. One high value means that the model expects a particular token, not that it is true.',
                {
                  in: 'Scores',
                  out: 'Percentages that add up to 100',
                  risk: 'you read a high value as “true”. It only means “likely here”',
                },
              ],
              [
                'Pick one',
                'Usually a weighted random choice, which is why the same prompt can give different answers.',
                <p key="more">
                  Settings such as temperature make the choice stricter or looser.{' '}
                  <LessonLink id="sampling">Try the settings on real scores.</LessonLink>
                </p>,
                {
                  in: 'Percentages',
                  out: 'One token',
                  risk: 'a rare token is drawn and the rest of the reply follows it',
                },
              ],
            ]}
            loop={{ from: 4, to: 0, label: 'add the token and repeat until an end token is picked' }}
          />
        }
      >
        <p>
          Predicting text well takes more than grammar. To continue “the capital of France is”, it
          helps to know geography. To continue a half-written function, it helps to know what the code
          does. Training pushes the model to pick up whatever makes its predictions better.
        </p>
        <Video
          id="LPZh9BOjkQs"
          title="Large Language Models explained briefly"
          author="3Blue1Brown"
          why="The best short introduction. It covers this whole lesson with animations."
        />
      </Section>

      <Section
        id="family"
        tldr={
          <>
            AI is the broad field. Machine learning is the part that learns from data. Deep learning
            does that with neural networks. LLMs are neural networks for text.
          </>
        }
        example={
          <>
            A thermostat rule is neither. A spam filter is machine learning. Face unlock is deep
            learning. ChatGPT is an app built around an LLM.
          </>
        }
        figures={<RingsFigure />}
      >
        <p>
          “Large” refers to the number of learned values, called parameters: from hundreds of millions
          to over a trillion. “Language” is where they started. Many current models also read images
          and audio.
        </p>
        <p>
          “Generative AI” is a different cut: any model that creates content. LLMs are generative, and
          so are image generators.
        </p>
      </Section>

      <Section
        id="learned"
        tldr={
          <>
            You do not program an LLM’s behaviour with if-statements. A training process adjusts its
            numbers until its predictions match example text.
          </>
        }
        example={
          <>
            Nobody told the tiny filter below that “prize” is suspicious. It counted how often the word
            appears in spam.
          </>
        }
        figures={<LearnedFigure />}
      >
        <p>
          This changes how you work with it. There is no line of code to fix when an answer is wrong.
          You change the input, add checks around the model, or train it further.
        </p>
        <p>
          It also explains odd behaviour: the model reflects its examples, including their gaps and
          mistakes. <LessonLink id="training">See how training works.</LessonLink>
        </p>
      </Section>

      <Section
        id="file"
        tldr={
          <>
            A trained model is two things: a big file of numbers (parameters, or weights) and a small
            program that multiplies them with your input.
          </>
        }
        example={
          <>
            Llama 3.1 8B has 8 billion parameters. At 2 bytes each, the file is 16 GB. It contains no
            sentences you could search.
          </>
        }
        figures={<FileFigure />}
      >
        <p>
          The file does not change while you use the model. It does not learn from your chat, and every
          user gets the same weights. A provider may use chats to train a later version, which is a
          policy question, not a property of the model.
        </p>
        <p>
          With <b>open-weight</b> models you can download the file. With <b>closed</b> models you only
          reach it through an API.
        </p>
      </Section>

      <Section
        id="assistant"
        tldr={
          <>
            Training on raw text gives a <b>base model</b>, which continues documents. More training on
            conversations gives an <b>assistant</b>, which answers.
          </>
        }
        example={
          <>
            Give a base model a question and it may answer, then ask itself the next question, as an FAQ
            page would.
          </>
        }
        figures={<AssistantFigure />}
      >
        <p>
          A chat is still one long text to the model. The API turns your list of messages into a single
          sequence, with special markers for who is speaking.
        </p>
        <Video
          id="zjkBMFhNj_g"
          title="Intro to Large Language Models"
          author="Andrej Karpathy, 1 hour"
          why="Follows the same path in more depth: the file, the training, the assistant, and what can go wrong."
        />
      </Section>

      <Section
        id="system"
        tldr={
          <>
            The model only turns text into text. Memory, files, web search, buttons and safety checks
            are ordinary software around it.
          </>
        }
        example={
          <>
            When a chat app “remembers” your name, the app stored it and quietly put it in the prompt.
          </>
        }
        figures={
          <>
            <Flow
              title="What happens when you send a message"
              example={CASES.sendMessage}
              steps={[
                [
                  'App',
                  'Shows the chat and sends your message to its own server.',
                  'It also handles what surrounds the model: showing text as it arrives, a stop button, retrying after a lost connection, and rendering Markdown safely.',
                  {
                    in: 'What you typed',
                    out: 'A request to its own server',
                    risk: 'the connection drops halfway through the reply',
                  },
                ],
                [
                  'Your backend',
                  'Checks who you are, loads the conversation, adds instructions and any documents, and holds the API key. Never put that key in a browser.',
                  <Flow
                    example={CASES.buildRequest}
                    key="more"
                    title="Building the request"
                    steps={[
                      ['Sign-in and limits', 'Who is asking, and have they used up their share?'],
                      ['Load history', 'Earlier messages from your database.'],
                      ['Find context', 'Documents or records that this question needs, limited to what the user may see.'],
                      ['Fit the window', 'Drop or summarise old messages when the text gets too long.'],
                      ['Send', 'With a timeout, and a plan for errors.'],
                    ]}
                  />,
                  {
                    in: 'A message and a signed-in user',
                    out: 'The full request to the model',
                    risk: 'the API key ends up in the browser, where anyone can copy it',
                  },
                ],
                [
                  'Model API',
                  'Checks limits, then turns the messages into one token sequence. Requests are independent: it keeps no conversation unless you use a feature that stores one.',
                  'Limits are usually counted in requests and tokens per minute. If you go over, the API answers with status 429. Wait, then try again with growing pauses.',
                  {
                    in: 'Instructions and all messages',
                    out: 'A place in the queue',
                    cost: 'Usually priced per token, in and out',
                    risk: 'too many requests at once get status 429',
                  },
                ],
                [
                  'Model on GPUs',
                  'Reads the whole prompt, then produces one token at a time, sharing the hardware with many other requests.',
                  <>
                    <Flow
                      title="Two phases"
                      example={CASES.twoPhases}
                      steps={[
                        ['Read (prefill)', 'All prompt tokens go through the model together. This decides how long you wait for the first word.'],
                        ['Write (decode)', 'One pass per new token. This decides how fast the text appears.'],
                      ]}
                    />
                    <p>A long prompt therefore delays the start, and a long answer the end.</p>
                  </>,
                  {
                    in: 'One token sequence',
                    out: 'New tokens, one at a time',
                    cost: 'Reading costs once per prompt, writing once per token',
                  },
                ],
                [
                  'Reply streams back',
                  'Tokens are sent as they are made, which is why replies appear word by word. Your backend saves the finished reply for the next turn.',
                  'Most APIs stream with server-sent events: one long HTTP response with many small “data:” lines. The last one says why the model stopped, for example because it finished or reached the length limit. Check it before you use the answer.',
                  {
                    in: 'Tokens as they are made',
                    out: 'Text on the screen and a saved message',
                    risk: 'the reply hit its length limit and nobody checked',
                  },
                ],
              ]}
            />
            <CodeExample
              title="A chat is a list you resend"
              samples={[
                { language: 'TypeScript', code: chatTs },
                { language: 'Python', code: chatPy },
              ]}
            />
          </>
        }
      >
        <p>
          Two patterns do most of the work in real products. <LessonLink id="rag">RAG</LessonLink>{' '}
          looks up relevant text and adds it to the prompt.{' '}
          <LessonLink id="agents">Agents</LessonLink> let the model ask for actions, which your code
          runs.
        </p>
      </Section>

      <Section
        id="alone"
        tldr={
          <>
            Alone, a model can work with the text in front of it and with patterns from training. It
            cannot look things up, act, or remember.
          </>
        }
        example={
          <>
            It can explain what a stock split is. It cannot know today’s share price unless something
            puts it in the prompt.
          </>
        }
        figures={<AloneFigure />}
      >
        <p>
          When you design a feature, ask what the model needs to see and who carries out the result. The
          answer is usually your code.
        </p>
        <p>
          Even for tasks it can do, a fluent answer is not proof of a correct one.{' '}
          <LessonLink id="llm-limits">Read about its limits.</LessonLink>
        </p>
        <p className="llm-sources">
          Model sizes:{' '}
          <Source href="https://ar5iv.labs.arxiv.org/html/2407.21783">The Llama 3 Herd of Models</Source>
          .
        </p>
      </Section>
    </LessonPage>
  )
}
