import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Calls back every frame with the seconds since the last one, while `on`. */
export function useFrame(on: boolean, tick: (dt: number) => void) {
  const latest = useRef(tick)
  useLayoutEffect(() => { latest.current = tick })
  useEffect(() => {
    if (!on) return
    let last = performance.now()
    let id = requestAnimationFrame(function step(now) {
      latest.current(Math.min(0.1, Math.max(0, now - last) / 1000))
      last = now
      id = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(id)
  }, [on])
}

/** Off-screen demos stop rendering. */
export function useInView(ref: RefObject<Element | null>) {
  const [seen, set] = useState(false)
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: '80px' })
    if (ref.current) watch.observe(ref.current)
    return () => watch.disconnect()
  }, [ref])
  return seen
}

export function useSize(ref: RefObject<Element | null>) {
  const [size, set] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => set({ w: el.clientWidth, h: el.clientHeight })
    read()
    const watch = new ResizeObserver(read)
    watch.observe(el)
    return () => watch.disconnect()
  }, [ref])
  return size
}

/** Pointer position in the coordinates of an SVG's viewBox. */
export function svgPoint(svg: SVGSVGElement, e: { clientX: number; clientY: number }): [number, number] {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
  return [p.x, p.y]
}

interface Drag { start?: (p: [number, number]) => void; move: (p: [number, number], from: [number, number]) => void; end?: () => void }

/** Pointer handlers that make one SVG element draggable by mouse, pen or finger. */
export function useDrag(svg: RefObject<SVGSVGElement | null>) {
  return useCallback((drag: Drag) => {
    return {
      style: { touchAction: 'none' as const },
      onPointerDown(e: PointerEvent<Element>) {
        if (e.button || !svg.current) return
        e.stopPropagation()
        const from = svgPoint(svg.current, e)
        const live = active
        live.current = { id: e.pointerId, from }
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.start?.(from)
      },
      onPointerMove(e: PointerEvent<Element>) {
        if (active.current?.id !== e.pointerId || !svg.current) return
        drag.move(svgPoint(svg.current, e), active.current.from)
      },
      onPointerUp(e: PointerEvent<Element>) {
        if (active.current?.id !== e.pointerId) return
        active.current = null
        drag.end?.()
      },
      onPointerCancel() { active.current = null; drag.end?.() },
    }
  }, [svg])
}
/** Only one element is dragged at a time, and it must survive re-renders mid-drag. */
const active: { current: { id: number; from: [number, number] } | null } = { current: null }
