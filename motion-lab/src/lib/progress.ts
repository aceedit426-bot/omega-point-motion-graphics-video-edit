import { useSyncExternalStore } from 'react'

const KEY = 'inbetween-v1'
interface Saved { done: string[]; score: number | null }
let state: Saved = { done: [], score: null }
try {
  const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null')
  if (Array.isArray(raw?.done)) state = { done: raw.done, score: typeof raw.score === 'number' ? raw.score : null }
} catch { /* Storage can be blocked. Progress then lasts for this visit. */ }

const listeners = new Set<() => void>()
function set(next: Saved) {
  state = next
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* as above */ }
  listeners.forEach((l) => l())
}
export const complete = (id: string) => { if (!state.done.includes(id)) set({ ...state, done: [...state.done, id] }) }
export const saveScore = (score: number) => set({ ...state, score: Math.max(score, state.score ?? 0) })
export const resetProgress = () => set({ done: [], score: null })
export const useProgress = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => state)
