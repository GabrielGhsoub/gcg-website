/** The hidden science surprises of the site, in the order of the lab notebook. */
export const DISCOVERY_IDS = [
  'atom',
  'newton',
  'quantum',
  'bigbang',
  'electron',
  'console',
] as const

/** One of the surprises. Each one can be found once per visitor. */
export type DiscoveryId = (typeof DISCOVERY_IDS)[number]

/**
 * Fired on `window` when the visitor finds a surprise for the first time (`detail` is its id)
 * and when the notebook is started over (`detail` is null).
 */
export const DISCOVERY_EVENT = 'gcg:discovery'

const STORAGE_KEY = 'gcg-lab'

export function isDiscoveryId(value: unknown): value is DiscoveryId {
  return DISCOVERY_IDS.some((id) => id === value)
}

// What this visitor has found, read from the browser's storage the first time it is asked.
let found: Set<DiscoveryId> | null = null

function foundSet(): Set<DiscoveryId> {
  if (found) return found
  found = new Set()
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (Array.isArray(saved)) {
      for (const id of saved) if (isDiscoveryId(id)) found.add(id)
    }
  } catch {
    // Storage is blocked or the entry is damaged: the notebook starts empty.
  }
  return found
}

function save(ids: Set<DiscoveryId>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
  } catch {
    // Without storage the notebook lasts until the page is closed.
  }
}

/** The surprises this visitor has found. In the browser only, once the page has mounted. */
export function foundDiscoveries(): ReadonlySet<DiscoveryId> {
  return foundSet()
}

// The lab notebook arrives a moment after the page (src/eggs). A surprise found before that
// waits here, so the notebook can still show its note.
let notebookListening = false
const early: DiscoveryId[] = []

/**
 * Report that the visitor found a surprise. Returns true the first time: it is then written
 * down, and the lab notebook (src/eggs) shows its note.
 */
export function discover(id: DiscoveryId): boolean {
  if (typeof window === 'undefined') return false
  const ids = foundSet()
  if (ids.has(id)) return false
  ids.add(id)
  save(ids)
  if (!notebookListening) early.push(id)
  window.dispatchEvent(new CustomEvent<DiscoveryId>(DISCOVERY_EVENT, { detail: id }))
  return true
}

/** For the lab notebook only: everything found is forgotten. */
export function forgetDiscoveries(): void {
  const ids = foundSet()
  ids.clear()
  save(ids)
  window.dispatchEvent(new CustomEvent<null>(DISCOVERY_EVENT, { detail: null }))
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
