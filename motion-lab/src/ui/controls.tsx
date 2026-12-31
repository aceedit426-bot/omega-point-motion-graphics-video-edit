import { AnimatePresence, motion } from 'motion/react'
import { useId, type CSSProperties, type ReactNode } from 'react'

const paths = {
  play: 'M8 5.5v13l11-6.5z', pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z',
  replay: 'M12 5V2L7 6l5 4V7a5.5 5.5 0 1 1-5.5 5.5h-2A7.5 7.5 0 1 0 12 5z',
  sound: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15 8.8v6.4a3.8 3.8 0 0 0 0-6.4zM15 5v2a5.3 5.3 0 0 1 0 10v2a7.3 7.3 0 0 0 0-14z',
  mute: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM21 9.9 19.6 8.5 17.5 10.6 15.4 8.5 14 9.9 16.1 12 14 14.1l1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4-2.1-2.1z',
  undo: 'M9 7V3L3 8.5 9 14v-4h5a4 4 0 0 1 0 8H8v2h6a6 6 0 0 0 0-13z',
  trash: 'M9 3h6l1 2h4v2H4V5h4zM6 9h12l-1 12H7z',
  check: 'M9.6 17.3 4.6 12.3 6.3 10.6 9.6 13.9 17.7 5.8 19.4 7.5z',
  cross: 'M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z',
  menu: 'M4 6h16v2H4zM4 11h16v2H4zM4 16h16v2H4z', next: 'M9 5l7 7-7 7-1.5-1.5L13 12 7.5 6.5z', prev: 'M15 5l-7 7 7 7 1.5-1.5L11 12l5.5-5.5z',
  plus: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z', loop: 'M7 7h9v3l5-4-5-4v3H5v7h2zM17 17H8v-3l-5 4 5 4v-3h11v-7h-2z',
}
export type IconName = keyof typeof paths
export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden className="shrink-0"><path d={paths[name]} /></svg>
)

export function IconButton({ icon, label, onClick, pressed, disabled }: { icon: IconName; label: string; onClick: () => void; pressed?: boolean; disabled?: boolean }) {
  return <button type="button" className="btn-icon aria-pressed:text-(--accent)" aria-label={label} title={label} aria-pressed={pressed} onClick={onClick} disabled={disabled}><Icon name={icon} /></button>
}

interface SliderProps { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void; onStart?: () => void; disabled?: boolean; digits?: number }
export function Slider({ label, value, min, max, step = 1, unit = '', onChange, onStart, disabled, digits = 0 }: SliderProps) {
  const id = useId()
  return (
    <div className={disabled ? 'opacity-40' : ''}>
      <div className="flex items-baseline justify-between gap-3 text-[15px]">
        <label htmlFor={id} className="text-soft">{label}</label>
        <output htmlFor={id} className="num text-[14px]">{value.toFixed(digits)}{unit}</output>
      </div>
      <input id={id} type="range" {...{ min, max, step, value, disabled }} onPointerDown={onStart} onKeyDown={(e) => !e.repeat && onStart?.()}
        onChange={(e) => onChange(+e.target.value)} style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties} />
    </div>
  )
}

/** One choice out of a few. A real radio group, so arrow keys work. */
export function Segments<T extends string>({ label, value, options, onChange, hideLabel }: { label: string; value: T; options: { id: T; text: string }[]; onChange: (v: T) => void; hideLabel?: boolean }) {
  const name = useId()
  return (
    <fieldset>
      <legend className={hideLabel ? 'sr-only' : 'mb-1.5 text-[15px] text-soft'}>{label}</legend>
      <div className="flex flex-wrap gap-1 rounded-xl bg-well p-1">
        {options.map((o) => (
          <label key={o.id} className="relative grid min-h-10 flex-auto cursor-pointer place-items-center rounded-lg px-3 text-center text-[14px] font-medium leading-tight text-soft transition-colors has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-ink">
            <input type="radio" className="sr-only" name={name} checked={value === o.id} onChange={() => onChange(o.id)} />
            {value === o.id && <motion.span layoutId={name} className="absolute inset-0 rounded-lg bg-raise ring-1 ring-line" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            <span className="relative">{o.text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function Feedback({ result }: { result: { ok: boolean; text: string } | null }) {
  return (
    <div aria-live="polite">
      <AnimatePresence mode="wait">
        {result && (
          <motion.div key={result.text} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            className={`mt-3 flex gap-2.5 text-[15px] leading-snug ${result.ok ? 'text-good' : 'text-bad'}`}>
            <span className="mt-px"><Icon name={result.ok ? 'check' : 'cross'} size={18} /></span><span>{result.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export const Heading = ({ title, children }: { title: string; children?: ReactNode }) => (
  <header className="mb-6 max-w-[62ch]"><h2 className="text-[28px] sm:text-[34px]">{title}</h2>{children && <p className="mt-2 text-[17px] text-soft">{children}</p>}</header>
)
