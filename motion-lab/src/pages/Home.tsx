import { useRef, useState, type ComponentType } from 'react'
import { lessons, share } from '../course/content'
import { GraphsCard } from '../demos/graphs'
import { KeyframesCard } from '../demos/keyframes'
import { MasksCard } from '../demos/masks'
import { calm, useFrame, useInView } from '../lib/hooks'
import { useProgress } from '../lib/progress'
import { Hero } from './Hero'
import { Briefing } from '../ui/Guide'
import { Icon } from '../ui/controls'

const cards: Record<string, ComponentType<{ t: number }>> = { keyframes: KeyframesCard, masks: MasksCard, graphs: GraphsCard }

function Live({ demo: Demo }: { demo: ComponentType<{ t: number }> }) {
  const ref = useRef<SVGSVGElement>(null)
  const [t, set] = useState(0.7)
  useFrame(useInView(ref) && !calm(), (dt) => set((v) => v + dt))
  return <svg ref={ref} viewBox="0 0 640 400" className="block w-full" aria-hidden><Demo t={t} /></svg>
}

const sources = [
  ['Adobe: Keyframe interpolation', 'https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/animation-keyframes/keyframe-interpolation.html'],
  ['Adobe: Speed between keyframes', 'https://helpx.adobe.com/after-effects/using/speed.html'],
  ['Adobe: Alpha channels and masks', 'https://helpx.adobe.com/after-effects/using/alpha-channels-masks-mattes.html'],
  ['Adobe: Mask tracking', 'https://helpx.adobe.com/after-effects/using/rigid-mask-tracking.html'],
  ['School of Motion: Graph Editor', 'https://www.schoolofmotion.com/blog/graph-editor-after-effects'],
  ['Google: Material motion', 'https://m1.material.io/motion/duration-easing.html'],
  ['MDN: Easing functions', 'https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function'],
]

export function Home() {
  const { done } = useProgress()
  const started = lessons.find((l) => share(l, done) > 0 && share(l, done) < 1) ?? lessons.find((l) => share(l, done) < 1)
  return (
    <>
      <section className="panel overflow-hidden bg-[linear-gradient(160deg,#182040,#12151c_55%)]">
        <div className="px-5 pt-7 sm:px-10 sm:pt-10">
          <h1 className="max-w-[15ch] text-[38px] leading-[1.03] sm:text-[52px]">Learn motion by moving it</h1>
          <p className="mt-4 max-w-[50ch] text-[17px] text-soft">Keyframes, masks and graphs, taught in a working lab. Start here: drag a handle and watch the badge change its mind.</p>
          <a className="btn-main mt-5" href={started ? `#${started.id}` : '#final'}>{done.length ? 'Continue the course' : 'Start with keyframes'}<Icon name="next" /></a>
        </div>
        <Hero />
      </section>
      <div className="mt-5"><Briefing clip="welcome" title="Hear the welcome" /></div>
      <section className="mt-12" aria-label="Lessons">
        <ul className="grid gap-5 md:grid-cols-3">
          {lessons.map((l) => {
            const s = Math.round(share(l, done) * 100)
            return (
              <li key={l.id} data-accent={l.accent}>
                <a href={`#${l.id}`} className="panel group flex h-full flex-col overflow-hidden transition-colors hover:border-(--accent)">
                  <Live demo={cards[l.id]} />
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-[24px]">{l.title}</h2>
                    <p className="mb-4 mt-1 text-soft">{l.promise}</p>
                    <div className="mt-auto flex items-center gap-3 text-[14px] text-soft"><div className="h-1.5 flex-1 overflow-hidden rounded bg-line"><div className="h-full rounded bg-(--accent)" style={{ width: `${s}%` }} /></div>{s ? `${s}% done` : `${l.chapters.length} demos, 1 lab`}</div>
                  </div>
                </a>
              </li>
            )
          })}
        </ul>
      </section>
      <footer className="mt-16 border-t border-line pt-6 text-[15px] text-soft">
        <p className="max-w-[70ch]">The explanations and demos are original. These references are good places to read further. Narration is a synthetic voice, made with the open Kokoro model.</p>
        <ul className="mt-3 flex flex-wrap gap-x-6">{sources.map(([n, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer" className="inline-block min-h-11 content-center underline decoration-line underline-offset-4 hover:text-ink">{n}</a></li>)}</ul>
      </footer>
    </>
  )
}
