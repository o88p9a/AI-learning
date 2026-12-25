import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react'
import type { ProgressSnapshot, ProgressStore } from '../lib/progress'

const ProgressContext = createContext<ProgressStore | null>(null)

export function ProgressProvider({ store, children }: { store: ProgressStore; children: ReactNode }) {
  return <ProgressContext value={store}>{children}</ProgressContext>
}

export function useProgressStore(): ProgressStore {
  const store = useContext(ProgressContext)
  if (!store) throw new Error('useProgressStore needs a ProgressProvider')
  return store
}

export function useProgress(): ProgressSnapshot {
  const store = useProgressStore()
  return useSyncExternalStore(store.subscribe, store.getSnapshot)
}
