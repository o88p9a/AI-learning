import { useState } from 'react'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { Bars, Check, Slider } from '../ui'
import { CASES } from './cases'

/** How likely a whole run is right, with and without a check after each step. */
export function StepsFigure() {
  const [rate, setRate] = useState(97)
  const [steps, setSteps] = useState(30)
  const [check, setCheck] = useState(false)
  const p = rate / 100
  // The check notices 9 of 10 mistakes, and the agent then gets one more try.
  const checked = p + (1 - p) * 0.9 * p
  const percent = (n: number) => `${(n * 100).toFixed(n > 0.995 || n < 0.1 ? 1 : 0)}%`
  const plain = p ** steps
  const better = checked ** steps

  return (
    <DiagramFigure title="Will the whole run be right?" example={CASES.steps}>
      <Slider
        label={`Each step is right ${rate}% of the time`}
        min={80}
        max={99}
        value={rate}
        onChange={setRate}
      />
      <Slider label={`${steps} steps`} min={1} max={100} value={steps} onChange={setSteps} />
      <Check label="Check after every step and retry once" checked={check} onChange={setCheck} />
      <Bars
        max={1}
        bars={[
          { label: 'Without checks', value: plain, text: percent(plain) },
          ...(check ? [{ label: 'With checks', value: better, text: percent(better) }] : []),
        ]}
      />
      <p className="note">
        Assumes that every step must be right, that steps are independent, and that the check
        catches 9 of 10 mistakes. Real agents also notice some errors on their own.
      </p>
    </DiagramFigure>
  )
}

export function PriceFigure() {
  return (
    <DiagramFigure title="The same prompt, with and without a full harness" example={CASES.price}>
      <div className="big-numbers">
        <div>
          Agent alone
          <strong>20 min, $9</strong>
          The game looked fine, but nothing reacted to the keyboard.
        </div>
        <div>
          Planner, builder, tester
          <strong>6 h, $200</strong>
          The game could be played.
        </div>
      </div>
      <p className="note">One experiment by Anthropic with Opus 4.5: “build a retro game maker”.</p>
    </DiagramFigure>
  )
}
