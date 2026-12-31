import { useState } from 'react'
import { complete, useProgress } from '../lib/progress'
import { Feedback } from './controls'
import { Tick } from './Guide'

export interface Verdict { ok: boolean; text: string }
export interface Challenge<S> { id: string; title: string; brief: string; check: (state: S) => Verdict }

/** Practical tasks, marked against whatever is on the lab bench right now. */
export function Challenges<S>({ list, state, onOpen }: { list: Challenge<S>[]; state: S; onOpen?: (id: string | null) => void }) {
  const { done } = useProgress()
  const [open, setOpen] = useState<string | null>(null)
  const [result, setResult] = useState<Verdict | null>(null)
  const choose = (id: string | null) => { setOpen(id); setResult(null); onOpen?.(id) }
  return (
    <section aria-label="Challenges" className="mt-8">
      <h3 className="text-[22px]">Challenges</h3>
      <p className="mt-1 text-soft">Use the lab above, then check your work.</p>
      <ul className="mt-4 grid items-start gap-3 md:grid-cols-2">
        {list.map((c) => {
          const on = open === c.id
          return (
            <li key={c.id} className="panel data-[on=true]:border-(--accent)" data-on={on}>
              <button type="button" aria-expanded={on} onClick={() => choose(on ? null : c.id)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 text-left font-medium hover:bg-raise"><Tick done={done.includes(c.id)} current={on} />{c.title}</button>
              {on && (
                <div className="px-4 pb-4">
                  <p className="leading-relaxed text-soft">{c.brief}</p>
                  <button type="button" className="btn-main mt-3" onClick={() => { const v = c.check(state); setResult(v); if (v.ok) complete(c.id) }}>Check my work</button>
                  <Feedback result={result} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
