import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'gcg-motion'

function isPaused(): boolean {
  return document.documentElement.dataset.motion === 'paused'
}

// The attribute on <html> is the truth; anything may read it, so watch the attribute itself.
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] })
  return () => observer.disconnect()
}

/**
 * True while the visitor has paused the site's ambient motion with the button in the footer
 * (`data-motion="paused"` on <html>). Always false in the page's HTML and while the browser
 * takes it over.
 */
export function useMotionPaused(): boolean {
  return useSyncExternalStore(subscribe, isPaused, () => false)
}

/** Pause or resume the ambient motion, and remember the choice for the next visit. */
export function setMotionPaused(paused: boolean): void {
  if (paused) document.documentElement.dataset.motion = 'paused'
  else delete document.documentElement.dataset.motion
  try {
    if (paused) localStorage.setItem(STORAGE_KEY, 'paused')
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage can be blocked; the choice then lasts until the page is closed.
  }
}

/** Bring back the choice of an earlier visit. Call once, after the page is alive. */
export function restoreMotionPaused(): void {
  try {
    if (localStorage.getItem(STORAGE_KEY) === 'paused') {
      document.documentElement.dataset.motion = 'paused'
    }
  } catch {
    // No storage, no saved choice.
  }
}
