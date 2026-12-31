import { useState } from 'react'
import type { Curve } from '../lib/curve'
import type { Question } from '../course/content'
import { complete, useProgress } from '../lib/progress'
import { Feedback, Heading } from './controls'
import { Tick } from './Guide'

const Mini = ({ c }: { c: Curve }) => (
  <svg viewBox="-6 -6 112 84" className="mb-2 w-full rounded-lg bg-well" aria-hidden><path d="M0 0V72H100" fill="none" stroke="var(--color-line)" strokeWidth="2" /><path d={`M0 72C${c[0] * 100} ${72 - c[1] * 72} ${c[2] * 100} ${72 - c[3] * 72} 100 0`} fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" /></svg>
)

export function Choices({ q, onAnswer, lock }: { q: Question; onAnswer: (ok: boolean) => void; lock?: boolean }) {
  const [pick, setPick] = useState<number | null>(null)
  const chosen = pick === null ? null : q.options[pick]
  const closed = !!chosen && (lock || !!chosen.ok)
  const curves = q.options.some((o) => o.curve)
  return (
    <div>
      <div className={`grid gap-2 ${curves ? 'grid-cols-3' : ''}`}>
        {q.options.map((o, i) => {
          const state = pick === i ? (o.ok ? 'right' : 'wrong') : closed && o.ok ? 'right' : undefined
          return (
            <button key={o.text} type="button" data-state={state} disabled={closed} onClick={() => { setPick(i); onAnswer(!!o.ok) }}
              className="min-h-12 rounded-xl border border-line bg-panel px-3 py-2.5 text-left text-[16px] leading-snug transition-colors not-disabled:hover:bg-raise data-[state=right]:border-good data-[state=wrong]:border-bad sm:px-4">
              {o.curve && <Mini c={o.curve} />}{o.text}
            </button>
          )
        })}
      </div>
      <Feedback result={chosen && { ok: !!chosen.ok, text: chosen.why }} />
    </div>
  )
}

export function Quiz({ questions }: { questions: Question[] }) {
  const { done } = useProgress()
  return (
    <section id="quiz" className="mt-16 scroll-mt-20">
      <Heading title="Knowledge check">Four short questions. If one goes wrong, read why and try again.</Heading>
      <ol className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-2">
        {questions.map((q) => (
          <li key={q.id}>
            <h3 className="mb-3 flex gap-3 text-[18px] leading-snug"><Tick done={done.includes(q.id)} /><span>{q.ask}</span></h3>
            <Choices q={q} onAnswer={(ok) => { if (ok) complete(q.id) }} />
          </li>
        ))}
      </ol>
    </section>
  )
}
