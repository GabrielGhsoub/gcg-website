import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { useHydrated } from './useHydrated'

type Theme = 'dark' | 'light'

const STORAGE_KEY = 'gcg-theme'

const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void }>({
  theme: 'light',
  toggleTheme: () => {},
})

// The inline script in index.html puts the saved theme (or the system setting) on <html>
// before the first paint, so that attribute is the truth when the app starts.
function readDocumentTheme(): Theme {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readDocumentTheme)
  // The HTML was written without knowing the visitor's theme. Take it over with the same
  // value, then show the real one right after.
  const hydrated = useHydrated()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((previous) => {
      const next = previous === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Storage can be blocked; the choice then lasts until the page is closed.
      }
      return next
    })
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
