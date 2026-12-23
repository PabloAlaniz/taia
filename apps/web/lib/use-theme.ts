'use client'

import { useSyncExternalStore } from 'react'
import { parseTheme, THEME_COOKIE, type Theme } from './theme'

const SYSTEM_DARK = '(prefers-color-scheme: dark)'
const ONE_YEAR = 31536000

// `data-theme` on <html> is the source of truth: the server renders it from the
// cookie and globals.css maps it to `color-scheme`. This hook only notifies the
// controls that show the current theme.
const listeners = new Set<() => void>()

function subscribe(listener: () => void): () => void {
  const system = window.matchMedia(SYSTEM_DARK)
  listeners.add(listener)
  system.addEventListener('change', listener)
  return () => {
    listeners.delete(listener)
    system.removeEventListener('change', listener)
  }
}

function readTheme(): Theme {
  return parseTheme(document.documentElement.dataset.theme)
}

function readIsDark(): boolean {
  const theme = readTheme()
  return theme === 'dark' || (theme === 'system' && window.matchMedia(SYSTEM_DARK).matches)
}

function setTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  document.cookie = `${THEME_COOKIE}=${theme};path=/;max-age=${ONE_YEAR};SameSite=Lax`
  listeners.forEach((listener) => listener())
}

/** The chosen theme and whether it looks dark now. Not known during hydration: see useIsClient. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => 'light' as const)
  const isDark = useSyncExternalStore(subscribe, readIsDark, () => false)
  return { theme, isDark, setTheme }
}
