/** The hidden science surprises of the site. Each one can be found once per visitor. */
export type DiscoveryId =
  | 'atom'
  | 'newton'
  | 'quantum'
  | 'bigbang'
  | 'elements'
  | 'constants'
  | 'electron'
  | 'console'

export const DISCOVERY_EVENT = 'gcg:discovery'

// The lab notebook arrives a moment after the page (src/eggs). A surprise found before that
// waits here, so the notebook can still count it.
let notebookListening = false
const early: DiscoveryId[] = []

/** Report that the visitor found a surprise. The lab notebook (src/eggs) keeps the count. */
export function discover(id: DiscoveryId): void {
  if (typeof window === 'undefined') return
  if (!notebookListening) early.push(id)
  window.dispatchEvent(new CustomEvent<DiscoveryId>(DISCOVERY_EVENT, { detail: id }))
}

/** For the lab notebook only: start listening, and collect what was found before it loaded. */
export function openDiscoveries(): DiscoveryId[] {
  notebookListening = true
  return early.splice(0)
}

/** For the lab notebook only: it stopped listening. */
export function closeDiscoveries(): void {
  notebookListening = false
}
