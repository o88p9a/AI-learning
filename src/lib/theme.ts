import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

/** index.html reads the same key before the first paint, so keep the two in step. */
export const THEME_KEY = 'ai-learning:theme'

const systemDark = () => window.matchMedia?.('(prefers-color-scheme: dark)')

function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme
  if (chosen === 'light' || chosen === 'dark') return chosen
  return systemDark()?.matches ? 'dark' : 'light'
}

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  const system = systemDark()
  system?.addEventListener('change', listener)
  return () => {
    listeners.delete(listener)
    system?.removeEventListener('change', listener)
  }
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Storage is blocked: the choice lasts until the tab closes.
  }
  for (const listener of listeners) listener()
}

/** The theme on screen: the reader's choice, or else the system setting. */
export const useTheme = (): Theme => useSyncExternalStore(subscribe, currentTheme)
