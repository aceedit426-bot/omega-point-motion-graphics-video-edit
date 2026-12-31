import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { lessons, parts, share } from './course/content'
import { calm } from './lib/hooks'
import { narrator } from './lib/narrator'
import { resetProgress, useProgress } from './lib/progress'
import { Final } from './pages/Final'
import { Home } from './pages/Home'
import { LessonPage } from './pages/LessonPage'
import { Defs } from './ui/art'
import { Icon, IconButton } from './ui/controls'
import { Tick } from './ui/Guide'

const routes = ['home', ...lessons.map((l) => l.id), 'final']
const read = () => { const h = location.hash.slice(1); return routes.includes(h) ? h : 'home' }

const Logo = () => <a href="#home" className="flex min-h-11 items-center gap-2.5 text-[18px] font-semibold tracking-tight"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="8" fill="#20242d" /><path d="M6 25C17 25 15 7 26 7" stroke="#4a86ff" strokeWidth="3" fill="none" strokeLinecap="round" /><circle cx="6" cy="25" r="2.6" fill="#fff" /><circle cx="26" cy="7" r="2.6" fill="#fff" /></svg>Inbetween</a>

function Nav({ route, onGo }: { route: string; onGo: () => void }) {
  const { done, score } = useProgress()
  const [asking, setAsking] = useState(false)
  const all = lessons.flatMap(parts)
  const total = Math.round((all.filter((i) => done.includes(i)).length / all.length) * 100)
  const item = 'flex min-h-11 items-center gap-3 rounded-lg px-3 text-[16px] text-soft transition-colors hover:bg-raise hover:text-ink aria-[current]:bg-raise aria-[current]:text-ink'
  const jump = (id: string) => { onGo(); document.getElementById(id)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }) }
  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-4">
      <Logo />
      <nav aria-label="Course">
        <ul className="grid gap-1">
          <li><a href="#home" onClick={onGo} className={item} aria-current={route === 'home' ? 'page' : undefined}><span className="w-5" />Overview</a></li>
          {lessons.map((l) => (
            <li key={l.id} data-accent={l.accent}>
              <a href={`#${l.id}`} onClick={onGo} className={item} aria-current={route === l.id ? 'page' : undefined}><Tick done={share(l, done) === 1} current={route === l.id} />{l.title}<span className="num ml-auto text-[13px]">{Math.round(share(l, done) * 100)}%</span></a>
              {route === l.id && <ul className="my-1 ml-[21px] border-l border-line pl-4">{[['watch', 'Guided demos'], ['lab', 'Lab and challenges'], ['quiz', 'Knowledge check']].map(([id, n]) => <li key={id}><button type="button" className="min-h-10 w-full rounded-lg px-3 text-left text-[15px] text-soft hover:bg-raise hover:text-ink" onClick={() => jump(id)}>{n}</button></li>)}</ul>}
            </li>
          ))}
          <li><a href="#final" onClick={onGo} className={item} aria-current={route === 'final' ? 'page' : undefined}><Tick done={(score ?? 0) >= 5} current={route === 'final'} />Final assessment</a></li>
        </ul>
      </nav>
      <div className="mt-auto px-3 pb-2 text-[15px] text-soft">
        <div className="mb-2 flex justify-between"><span>Course progress</span><span className="num" data-testid="total">{total}%</span></div>
        <div className="h-1.5 overflow-hidden rounded bg-line" role="progressbar" aria-label="Course progress" aria-valuenow={total} aria-valuemin={0} aria-valuemax={100}><motion.div className="h-full rounded bg-[linear-gradient(90deg,#2fd4ea,#4a86ff,#a378ff)]" animate={{ width: `${total}%` }} /></div>
        {(total > 0 || score !== null) && (asking
          ? <div className="mt-2 flex items-center gap-1"><span className="mr-auto">Clear it all?</span><button type="button" className="min-h-11 px-2 text-bad" onClick={() => { resetProgress(); setAsking(false) }}>Clear</button><button type="button" className="min-h-11 px-2" onClick={() => setAsking(false)}>Keep</button></div>
          : <button type="button" className="mt-2 min-h-11 hover:text-ink" onClick={() => setAsking(true)}>Reset progress</button>)}
      </div>
    </div>
  )
}

export function App() {
  const [route, setRoute] = useState(read)
  const [menu, setMenu] = useState(false)
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    const go = () => { if (narrator.playing()) narrator.pause(); setRoute(read()); setMenu(false); scrollTo(0, 0); main.current?.focus({ preventScroll: true }) }
    addEventListener('hashchange', go)
    return () => removeEventListener('hashchange', go)
  }, [])
  useEffect(() => {
    if (!menu) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [menu])
  const lesson = lessons.find((l) => l.id === route)
  return (
    <MotionConfig reducedMotion="user">
      <Defs />
      <aside className="fixed inset-y-0 left-0 z-20 w-[272px] border-r border-line bg-ground/80 max-lg:hidden"><Nav route={route} onGo={() => {}} /></aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-ground px-4 py-2 lg:hidden"><Logo /><IconButton icon="menu" label="Open course menu" onClick={() => setMenu(true)} /></header>
      <AnimatePresence>
        {menu && <motion.div className="fixed inset-0 z-40 bg-black/60 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)}>
          <motion.div role="dialog" aria-modal="true" aria-label="Course menu" className="absolute inset-y-0 left-0 w-[min(300px,86vw)] bg-panel" initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: 'tween', duration: 0.28, ease: [0.16, 1, 0.3, 1] }} onClick={(e) => e.stopPropagation()}>
            <button type="button" autoFocus className="btn-icon absolute right-3 top-4 z-10" aria-label="Close menu" onClick={() => setMenu(false)}><Icon name="cross" /></button><Nav route={route} onGo={() => setMenu(false)} />
          </motion.div>
        </motion.div>}
      </AnimatePresence>
      <main ref={main} tabIndex={-1} className="px-4 pb-24 pt-6 outline-none sm:px-6 lg:ml-[272px] lg:px-10 lg:pt-10">
        <motion.div key={route} className="mx-auto max-w-[1240px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          {lesson ? <LessonPage lesson={lesson} /> : route === 'final' ? <Final /> : <Home />}
        </motion.div>
      </main>
    </MotionConfig>
  )
}
