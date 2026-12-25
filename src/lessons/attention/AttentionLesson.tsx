import { useEffect, type ReactNode } from 'react'
import { useProgressStore } from '../../components/ProgressContext'
import { Quiz, type QuizResult } from '../../components/Quiz'
import { Tldr } from '../../components/Tldr'
import { CodeExample } from '../../components/CodeExample'
import { Video } from '../../components/Video'
import { DecodeFigure } from './DecodeFigure'
import { EXAMPLES } from './examples'
import {
  BlockFigure,
  CacheFigure,
  HeadsFigure,
  MaskFigure,
  MixFigure,
  ProjectionFigure,
  ScalingFigure,
  ScoreFigure,
  SoftmaxFigure,
} from './figures'
import { PathFigure } from './PathFigure'
import { PositionFigure } from './PositionFigure'
import { QUESTIONS } from './questions'
import { LESSON_ID, SECTIONS, type SectionId } from './sections'
import { ArcSentence, Choice, ENDINGS, HEAD_OPTIONS, Readout, SentenceBar } from './Sentence'
import { SoftmaxPlayground } from './SoftmaxPlayground'
import { useAttention } from './useAttention'

function Section({ id, text, children }: { id: SectionId; text: ReactNode; children: ReactNode }) {
  return (
    <section className="lesson-section" id={id}>
      <div className="prose">
        <h2>{SECTIONS.find((section) => section.id === id)?.title}</h2>
        {text}
      </div>
      <div className="figures">{children}</div>
    </section>
  )
}

/** Marks a section as read once it crosses the middle of the screen. */
function useReadingProgress() {
  const store = useProgressStore()
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) store.visitSection(LESSON_ID, entry.target.id)
        }
      },
      { rootMargin: '-50% 0px -49% 0px' },
    )
    for (const { id } of SECTIONS) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [store])
}

export function AttentionLesson({ section }: { section: string | undefined }) {
  const store = useProgressStore()
  const state = useAttention()
  useReadingProgress()

  useEffect(() => {
    const scroll = () => section && document.getElementById(section)?.scrollIntoView()
    scroll()
    // Following a link to the section already in the address changes nothing, so
    // the browser stays put. Someone returning to it from the quiz expects to move.
    const repeat = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (link?.href === window.location.href) scroll()
    }
    window.addEventListener('click', repeat)
    return () => window.removeEventListener('click', repeat)
  }, [section])

  const finish = (result: QuizResult) =>
    store.recordAttempt(LESSON_ID, { at: new Date().toISOString(), ...result })

  return (
    <article>
      <div className="hero">
        <div className="page">
          <h1>How attention works</h1>
          <p>
            A language model reads “overloaded” and has to work out what was overloaded. Attention
            is
            the step where it looks back. Swap the last word, or pick any other word, and watch
            where
            it looks.
          </p>
          <ArcSentence state={state} />
          <Readout state={state} />
          <div className="row">
            <Choice legend="Last word" options={ENDINGS} value={state.ending} onChange={state.setEnding} />
            <Choice legend="Head" options={HEAD_OPTIONS} value={state.head} onChange={state.setHead} />
          </div>
        </div>
      </div>

      <SentenceBar state={state} />

      <div className="page">
        <div className="intro">
          <Tldr
            example={
              <>
                In the sentence above, “overloaded” takes most of its information from “server”, and
                “malformed” takes it from “request”.
              </>
            }
          >
            Attention lets each token (roughly, a word) collect information from the tokens before
            it, and take more from the relevant ones.
          </Tldr>
          <p className="note">
            The figures compute real attention on a tiny model with hand-set numbers. The bar above
            stays with you: darker words get more attention from the selected one, and the figures
            follow your selection.
          </p>
        </div>

        <PathFigure state={state} />

        <Video
          id="eMlx5fFNoYc"
          title="Attention in transformers, step-by-step"
          author="3Blue1Brown"
          why="The best visual introduction. Watch it first if queries, keys and values are new to you."
        />

        <Section
          id="projections"
          text={
            <>
              <Tldr
                example={
                  <>
                    On a job board, your search is the query, the title of a posting is its key, and
                    the posting you open is the value.
                  </>
                }
              >
                Every token gets three lists of numbers. Its <b className="query">query</b> says
                what it is looking for, its <b className="key">key</b> says how it can be found, and
                its <b className="value">value</b> is what it passes on.
              </Tldr>
              <p>
                A token starts as one list of numbers, its embedding. Three learned matrices turn it
                into the query, key and value.
              </p>
              <p>
                Unlike a map lookup, which returns the one matching entry, attention returns a blend
                of all entries in proportion to how well they match.
              </p>
              <p>
                The three are separate because they do different jobs. “overloaded” looks for a
                machine but is not one, so its query and key must be able to differ.
              </p>
            </>
          }
        >
          <ProjectionFigure state={state} />
          <CodeExample title="Projections" samples={EXAMPLES.projections} />
        </Section>

        <Section
          id="scores"
          text={
            <>
              <Tldr
                example={
                  <>
                    The query [2, 1] and the key [3, 0] score 2×3 + 1×0 = 6, a good match. With the
                    key [0, 1], the score is only 1.
                  </>
                }
              >
                A score says how well one token’s query fits another token’s key. Multiply the two
                lists number by number, then add up the results.
              </Tldr>
              <p>
                Compare “overloaded” with “server”, then with “request”. Both are things, so both
                score. Only the server is also a machine, so it scores higher.
              </p>
              <p>
                Then compare it with “The” and “the”. The scores are identical, because so far
                nothing says where a word sits. The next section fixes that.
              </p>
            </>
          }
        >
          <ScoreFigure state={state} />
        </Section>

        <Section
          id="position"
          text={
            <>
              <Tldr
                example={
                  <>
                    “Dog bites man” and “man bites dog” contain the same words. Without positions,
                    attention could not tell them apart.
                  </>
                }
              >
                Scores depend only on content, so word order has to be added. Rotary embeddings
                (RoPE) turn each query and key by an angle set by its position.
              </Tldr>
              <p>
                Move both tokens together: the score stays the same. Move one: it changes. The score
                now depends on content and on the distance between the tokens, wherever they are in
                the text.
              </p>
              <p>
                Values are not rotated, so what a token passes on does not depend on where it sits.
                Llama and many other open models use RoPE. The toy model on this page leaves it out.
              </p>
            </>
          }
        >
          <PositionFigure />
          <CodeExample title="Rotary embeddings" samples={EXAMPLES.rope} />
        </Section>

        <Section
          id="softmax"
          text={
            <>
              <Tldr
                example={
                  <>
                    The scores 2, 1 and 0 become 67%, 24% and 9%.
                  </>
                }
              >
                Softmax turns any list of scores into percentages that add up to 100%, and gives the
                highest score a bigger lead.
              </Tldr>
              <p>
                It raises <i>e</i> to each score, then divides by the total. Only the differences
                matter: a lead of 2 points always means a share about 7.4 times as large, since e² ≈
                7.4.
              </p>
              <p>
                The resulting shares are the attention weights, the numbers behind the arcs at the
                top of this page.
              </p>
            </>
          }
        >
          <SoftmaxFigure state={state} />
          <SoftmaxPlayground />
          <CodeExample title="Softmax" samples={EXAMPLES.softmax} />
        </Section>

        <Section
          id="scaling"
          text={
            <>
              <Tldr
                example={
                  <>
                    Scores of 8 and 4 become 98% and 2%. With d = 4 you divide by 2 first, and
                    scores of 4 and 2 become 88% and 12%.
                  </>
                }
              >
                Longer queries and keys give bigger scores, and softmax then gives almost everything
                to one token. Dividing by √d, where d is their length, prevents that.
              </Tldr>
              <p>
                Each extra number adds one more product to the sum, so the typical score grows with
                √d. Move the slider and watch the raw version collapse onto one key.
              </p>
              <p>
                This matters in training. When softmax is that one-sided, its gradient is close to
                zero and the head stops learning. This division is the “scaled” in scaled
                dot-product attention.
              </p>
            </>
          }
        >
          <ScalingFigure />
        </Section>

        <Section
          id="mask"
          text={
            <>
              <Tldr
                example={
                  <>
                    In “I drink tea”, the word “drink” can see “I” but not “tea”, because “tea” is
                    what the model has to predict at that point.
                  </>
                }
              >
                Each token can see itself and the tokens before it, never the ones after it.
              </Tldr>
              <p>
                Scores for later tokens are set to −∞ before softmax, which makes their weight
                exactly zero.
              </p>
              <p>
                Look at the row for “it” with the first head. The word that settles its meaning has
                not arrived yet, so its attention is split evenly between “server” and “request”.
              </p>
              <p>
                Now turn the mask off and count the rows that depend on the last word. With the mask
                on, only the last row does. Adding text never changes earlier results, so they can
                be cached and reused.
              </p>
            </>
          }
        >
          <MaskFigure state={state} />
        </Section>

        <Section
          id="mix"
          text={
            <>
              <Tldr
                example={
                  <>
                    With weights of 75% and 25% and values of 8 and 4, the output is 0.75×8 + 0.25×4
                    = 7.
                  </>
                }
              >
                The output for a token is the sum of all the values it can see, each multiplied by
                its weight.
              </Tldr>
              <p>
                With the first head, the output for “overloaded” is mostly “thing” and “machine”.
                The server’s content has moved to the position of another word.
              </p>
              <p>
                A large weight does not prove influence. If the value is close to zero, the token
                still contributes almost nothing, so be careful with explanations based on attention
                maps.
              </p>
            </>
          }
        >
          <MixFigure state={state} />
          <CodeExample title="Attention, all steps together" samples={EXAMPLES.attention} />
        </Section>

        <Section
          id="heads"
          text={
            <>
              <Tldr
                example={
                  <>
                    Three people review the same pull request: one checks security, one checks
                    naming, one checks tests. Their notes are then combined.
                  </>
                }
              >
                A head is one complete round of attention with its own matrices. A layer runs
                several at once, so each can look for something different.
              </Tldr>
              <p>
                Each head works on a narrow slice, so 32 heads of width 128 cost about as much as
                one of width 4,096, but give 32 separate patterns.
              </p>
              <p>
                The two heads here were given their questions. Trained heads find their own. Some
                are readable, such as heads that attend to the previous token, and many are not.
              </p>
            </>
          }
        >
          <HeadsFigure state={state} />
          <CodeExample title="Several heads" samples={EXAMPLES.multiHead} />
        </Section>

        <Section
          id="block"
          text={
            <>
              <Tldr
                example={
                  <>
                    A team shares what it knows in a meeting, then everyone works alone on what they
                    heard. Repeat 32 times.
                  </>
                }
              >
                A transformer layer has two parts. Attention moves information between tokens, then
                a feed-forward network processes each token on its own. The model stacks many such
                layers.
              </Tldr>
              <p>
                Neither part replaces its input. Each adds its result to a running stream, so later
                layers can still read what earlier ones wrote.
              </p>
              <p>
                At the last position, the stream ends up holding what is needed to predict the next
                token. Select a part to see what goes in and what comes out.
              </p>
            </>
          }
        >
          <BlockFigure />
          <Video
            id="kCc8FmEb1nY"
            title="Let’s build GPT: from scratch, in code, spelled out"
            author="Andrej Karpathy, 1 h 56 min"
            why="Builds this whole diagram in PyTorch, line by line, and trains it. The best next step if you learn by coding."
          />
        </Section>

        <Section
          id="cache"
          text={
            <>
              <Tldr
                example={
                  <>
                    After a prompt of 1,000 tokens, each head computes one new key and value for the
                    next token instead of 1,001. It is memoisation, paid for in GPU memory.
                  </>
                }
              >
                Keys and values of earlier tokens never change, so the model stores them instead of
                computing them again for every new token. That store is the KV cache.
              </Tldr>
              <p>
                A long prompt therefore costs twice: a delay while it is first processed (prefill),
                then memory for as long as the model is generating.
              </p>
              <p>
                The cache grows with context length and with the number of conversations, which
                often limits how many users one GPU can serve. Sharing keys and values between query
                heads shrinks it and keeps every attention pattern.
              </p>
              <p>
                Agents depend on this too. If the start of the prompt stays unchanged, its cache can
                be reused. An edit near the start forces everything after it to be recomputed.
              </p>
            </>
          }
        >
          <DecodeFigure />
          <CacheFigure />
          <CodeExample title="A head with a KV cache" samples={EXAMPLES.kvCache} />
          <Video
            id="Mn_9W1nCFLo"
            title="LLaMA explained: KV-Cache, Rotary Positional Embedding, RMS Norm, Grouped Query Attention, SwiGLU"
            author="Umar Jamil"
            start={2422}
            why="Starts at the KV cache, then covers grouped-query attention. Rotary embeddings are at 24:31."
          />
        </Section>

        <Section
          id="quiz"
          text={
            <p>
              Seven questions that ask you to apply the ideas rather than repeat them. Your first
              answer counts, and your score is saved when you finish.
            </p>
          }
        >
          <Quiz questions={QUESTIONS} onFinish={finish} />
        </Section>
      </div>
    </article>
  )
}
