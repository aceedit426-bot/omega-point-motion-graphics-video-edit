import type { ComponentType } from 'react'
import { lessons, share, type Lesson } from '../course/content'
import { graphDemos } from '../demos/graphs'
import { keyframeDemos } from '../demos/keyframes'
import type { DemoProps } from '../demos/kit'
import { maskDemos } from '../demos/masks'
import { GraphLab } from '../labs/GraphLab'
import { KeyframeLab } from '../labs/KeyframeLab'
import { MaskLab } from '../labs/MaskLab'
import { useProgress } from '../lib/progress'
import { Heading, Icon } from '../ui/controls'
import { Briefing, Guide } from '../ui/Guide'
import { Quiz } from '../ui/Quiz'

const kit: Record<string, { demos: Record<string, ComponentType<DemoProps>>; lab: ComponentType; clip: string; title: string; about: string }> = {
  keyframes: { demos: keyframeDemos, lab: KeyframeLab, clip: 'k-lab', title: 'Keyframe lab', about: 'Drag the plane, the diamonds or the playhead. Changing any value adds a keyframe where the playhead is.' },
  masks: { demos: maskDemos, lab: MaskLab, clip: 'm-lab', title: 'Masking lab', about: 'Drag a mask on the picture, or pull its white dot to resize it. Every slider updates the picture as you move it.' },
  graphs: { demos: graphDemos, lab: GraphLab, clip: 'g-lab', title: 'Graph editor', about: 'Drag the handles on either graph. The badge below is driven by this curve and nothing else.' },
}

export function LessonPage({ lesson }: { lesson: Lesson }) {
  const { done } = useProgress()
  const k = kit[lesson.id]
  const Lab = k.lab
  const s = Math.round(share(lesson, done) * 100)
  const next = lessons[lessons.indexOf(lesson) + 1]
  return (
    <div data-accent={lesson.accent}>
      <header id="watch" className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div><h1 className="text-[36px] sm:text-[46px]">{lesson.title}</h1><p className="mt-1 text-[18px] text-soft">{lesson.promise}</p></div>
        <p className="num text-[15px] text-soft">{s}% done</p>
      </header>
      <Guide chapters={lesson.chapters} demos={k.demos} />
      <section id="lab" className="mt-16 scroll-mt-20">
        <Heading title={k.title}>{k.about}</Heading>
        <Briefing clip={k.clip} title="Hear how the lab works" />
        <Lab />
      </section>
      <Quiz questions={lesson.quiz} />
      <section className="panel mt-16 flex flex-wrap items-center gap-4 p-5 sm:p-6">
        <div className="min-w-[220px] flex-1">
          <h2 className="text-[22px]">{s === 100 ? `${lesson.title} complete` : `${s}% of this lesson done`}</h2>
          <p className="mt-1 text-soft">{s === 100 ? 'Every demo, challenge and question is finished.' : 'You can move on now and come back for the rest.'}</p>
        </div>
        <a className="btn-main" href={`#${next?.id ?? 'final'}`}>{next ? `Next: ${next.title}` : 'Final assessment'}<Icon name="next" /></a>
      </section>
    </div>
  )
}
