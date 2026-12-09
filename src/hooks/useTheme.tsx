import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { useHydrated } from './useHydrated'

type Theme = 'dark' | 'light'
/** A place on screen, in pixels from the top left of the window. */
interface Point {
  x: number
  y: number
}

const STORAGE_KEY = 'gcg-theme'

const ThemeContext = createContext<{
  theme: Theme
  /** Switch theme. With a point, the new theme spreads over the page as a circle from there. */
  toggleTheme: (from?: Point) => void
}>({
  theme: 'light',
  toggleTheme: () => {},
})

// The inline script in index.html puts the saved theme (or the system setting) on <html>
// before the first paint, so that attribute is the truth when the app starts.
function readDocumentTheme(): Theme {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

// The reveal that is running, so a quick second click does not clean up after the first one.
let currentReveal: ViewTransition | undefined

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readDocumentTheme)
  // The HTML was written without knowing the visitor's theme. Take it over with the same
  // value, then show the real one right after.
  const hydrated = useHydrated()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggleTheme = useCallback((from?: Point) => {
    const root = document.documentElement
    const next: Theme = readDocumentTheme() === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage can be blocked; the choice then lasts until the page is closed.
    }

    const apply = () => {
      root.dataset.theme = next
      flushSync(() => setTheme(next))
    }

    // The circular reveal needs the View Transitions API. Without it, without a starting
    // point, or when the visitor asked for reduced motion, the theme simply changes.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!from || reduced || typeof document.startViewTransition !== 'function') {
      apply()
      return
    }

    // The circle has to reach the farthest corner of the window.
    const radius = Math.hypot(
      Math.max(from.x, window.innerWidth - from.x),
      Math.max(from.y, window.innerHeight - from.y),
    )
    root.style.setProperty('--theme-x', `${from.x}px`)
    root.style.setProperty('--theme-y', `${from.y}px`)
    root.style.setProperty('--theme-r', `${radius}px`)
    // chrome.css draws the reveal while this attribute is set.
    root.dataset.themeSwitch = next

    const reveal = document.startViewTransition(apply)
    currentReveal = reveal
    const cleanUp = () => {
      if (currentReveal !== reveal) return
      currentReveal = undefined
      delete root.dataset.themeSwitch
      root.style.removeProperty('--theme-x')
      root.style.removeProperty('--theme-y')
      root.style.removeProperty('--theme-r')
    }
    reveal.finished.then(cleanUp, cleanUp)
  }, [])

  return (
    <ThemeContext.Provider value={{ theme: hydrated ? theme : 'light', toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
