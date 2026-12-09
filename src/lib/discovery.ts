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

/** Report that the visitor found a surprise. The lab notebook (src/eggs) keeps the count. */
export function discover(id: DiscoveryId): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<DiscoveryId>(DISCOVERY_EVENT, { detail: id }))
}
