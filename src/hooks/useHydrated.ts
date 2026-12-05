import { useState, useSyncExternalStore } from 'react'

const subscribeNever = () => () => {}

/**
 * False while a page is rendered at build time and while the browser takes over that HTML,
 * true on every render after. Anything only the browser knows (the saved theme, the scroll
 * position) branches on this, so the first browser render matches the HTML exactly.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  )
}

/**
 * True when this component was already part of the page's HTML. Frozen when it mounts: a
 * component that appears later (after an in-site click) gets false.
 */
export function useMountedFromHtml(): boolean {
  const hydrated = useHydrated()
  const [fromHtml] = useState(!hydrated)
  return fromHtml
}
