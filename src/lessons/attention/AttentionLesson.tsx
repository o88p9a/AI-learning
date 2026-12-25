import { useEffect, type ReactNode } from 'react'
import { useProgressStore } from '../../components/ProgressContext'
import { Quiz, type QuizResult } from '../../components/Quiz'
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
import { QUESTIONS } from './questions'
import { LESSON_ID, SECTIONS, type SectionId } from './sections'
import { ArcSentence, Choice, ENDINGS, HEAD_OPTIONS, Readout, SentenceBar } from './Sentence'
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
            A language model reads “overloaded” and has to work out what was overloaded. Attention is
            the step where it looks back. Swap the last word, or pick any other word, and watch where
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
        <p className="note">
          The figures compute real attention on a model small enough to read: nine words, six numbers
          per word, matrices set by hand. The bar above stays with you. Darker words get more
          attention from the selected one, and every figure follows your selection.
        </p>

        <Section
          id="projections"
          text={
            <>
              <p>
                Each token enters as a list of numbers, its embedding. Three learned matrices turn
                that one list into three shorter ones, each with a different job.
              </p>
              <p>
                Think of a lookup in a map, but a soft one. The <b className="query">query</b> is
                what you search for, the <b className="key">key</b> is what each entry is indexed
                under, and the <b className="value">value</b> is what you get back. A map returns
                the one entry whose key matches. Attention returns a blend of all entries, in
                proportion to how well they match.
              </p>
              <p>
                Keeping the three apart matters. “overloaded” looks for a machine, but it is not one
                itself, so its query and its key have to be able to differ.
              </p>
            </>
          }
        >
          <ProjectionFigure state={state} />
        </Section>

        <Section
          id="scores"
          text={
            <>
              <p>
                To see how relevant one token is to another, multiply the first token’s query by the
                second token’s key, number by number, and add up the results. Large positive numbers
                in the same places give a high score.
              </p>
              <p>
                Compare “overloaded” with “server” and then with “request”. Both are things, so both
                score. Only the server is also a machine.
              </p>
              <p>
                Now pick “The” and “the” as the token to compare with. Their scores are identical,
                because nothing here says where a word sits. Real models add position information.
                Many rotate each query and key by an angle that depends on its position (rotary
                embeddings, or RoPE), so distance affects the score too.
              </p>
            </>
          }
        >
          <ScoreFigure state={state} />
        </Section>

        <Section
          id="softmax"
          text={
            <>
              <p>
                Scores can be any size. Softmax raises <i>e</i> to each score and divides by the
                total, which gives positive shares that add up to 100%. A lead of 2 points becomes a
                share about 7.4 times as large, since e² ≈ 7.4.
              </p>
              <p>
                That exponential is also a hazard. A wider head sums more products, so its dot
                products spread further from zero: the standard deviation grows with √d. Move the
                slider and watch the raw version give nearly everything to one key.
              </p>
              <p>
                Once softmax saturates like that, its gradient is close to zero and the head stops
                learning. Dividing every score by √d keeps the spread constant at any width. That is
                the “scaled” in scaled dot-product attention.
              </p>
            </>
          }
        >
          <SoftmaxFigure state={state} />
          <ScalingFigure />
        </Section>

        <Section
          id="mask"
          text={
            <>
              <p>
                A model that generates text is trained to predict each next token. If a position
                could see the tokens after it, the answer would be in plain view. So scores for
                later tokens are set to −∞ before softmax, which makes their weight exactly zero.
              </p>
              <p>
                Look at the row for “it”. The word that settles its meaning has not arrived yet, so
                the first head splits it evenly between “server” and “request”.
              </p>
              <p>
                The mask has a consequence you will meet in production. Turn it off and count the
                rows that depend on the last word. With the mask on, only the last row does. Earlier
                results never change when text is appended, so they can be cached and reused.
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
              <p>
                Each visible token’s value is multiplied by its weight, and the results are added
                up. The sum is what this head reports back for the selected token.
              </p>
              <p>
                For “overloaded”, the output is mostly “thing” and “machine”: the server’s content
                has moved to the position of a different word. That is all attention does. It moves
                information between positions.
              </p>
              <p>
                Weight alone does not tell you what mattered. A token with a large weight and a
                near-zero value contributes almost nothing, so be careful when someone explains a
                prediction with an attention map.
              </p>
            </>
          }
        >
          <MixFigure state={state} />
        </Section>

        <Section
          id="heads"
          text={
            <>
              <p>
                One set of matrices can ask one kind of question. A layer therefore runs several
                heads side by side, each with its own query, key and value matrices, and joins their
                outputs.
              </p>
              <p>
                Heads are cheap because each works on a narrow slice. 32 heads of width 128 cost
                about as much as one head of width 4,096, but produce 32 separate patterns.
              </p>
              <p>
                The two heads here were given their questions. Trained heads find their own. Some
                turn out to be readable, such as heads that attend to the previous token, and many
                do not.
              </p>
            </>
          }
        >
          <HeadsFigure state={state} />
        </Section>

        <Section
          id="block"
          text={
            <>
              <p>
                Attention is one of two parts in a transformer layer. The other, a feed-forward
                network, processes each position on its own.
              </p>
              <p>
                Neither part replaces its input. Each adds its result to a running stream, so later
                layers can still read what earlier ones wrote. By the end, the vector at the last
                position has collected enough to predict the next token.
              </p>
              <p>Select a part to see what goes in and what comes out.</p>
            </>
          }
        >
          <BlockFigure />
        </Section>

        <Section
          id="cache"
          text={
            <>
              <p>
                Text is generated one token at a time. Because of the mask, keys and values of
                earlier tokens never change, so the server keeps them. Each step then computes one
                new query and compares it with every cached key.
              </p>
              <p>
                This is why a long prompt has two costs: a delay while the whole prompt is processed
                (prefill), then a cache that stays in GPU memory for as long as the model is
                generating.
              </p>
              <p>
                The cache grows with context length and with the number of conversations, which often
                limits how many users one GPU can serve. Sharing keys and values between query heads
                cuts it without removing any attention patterns.
              </p>
              <p>
                It will matter again for agents. A harness that keeps the start of its prompt
                unchanged lets the provider reuse the cache. One that edits early text forces
                everything after the edit to be recomputed.
              </p>
            </>
          }
        >
          <CacheFigure />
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
