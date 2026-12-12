import { useEffect, useRef, useState } from 'react'

/**
 * A ref to put on an element, and whether that element is on screen or about to be (within
 * `margin` of it). False in the page's HTML and until the browser has looked. Ambient motion
 * hangs on this, so it only runs where a visitor can see it.
 */
export function useOnScreen<T extends Element>(margin = '200px') {
  const ref = useRef<T>(null)
  const [onScreen, setOnScreen] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => setOnScreen(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: margin },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [margin])

  return [ref, onScreen] as const
}
