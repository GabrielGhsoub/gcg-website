import { useEffect, useState, type MouseEvent } from 'react'
import { DISCOVERY_EVENT, DISCOVERY_IDS, foundDiscoveries } from '../lib/discovery'

// The lab notebook lives in a file that is fetched after the page (src/eggs). A click that
// comes before it has arrived simply waits for it.
function openNotebook(event: MouseEvent<HTMLButtonElement>) {
  const button = event.currentTarget
  void import('../eggs').then((module) => module.openNotebook(button)).catch(() => {})
}

/**
 * The way into the lab notebook of the site's hidden surprises. It stays out of sight until
 * the visitor has found one, then says how many: "Lab notebook · 2 of 6".
 */
export function FooterConstants() {
  // Nothing is known while the page is built, nor until it has mounted: nothing is shown.
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    const update = () => {
      const found = foundDiscoveries().size
      // Once shown it stays, so starting the notebook over does not take it from under the
      // visitor's focus.
      setCount((shown) => (shown === null && found === 0 ? null : found))
    }
    update()
    window.addEventListener(DISCOVERY_EVENT, update)
    return () => window.removeEventListener(DISCOVERY_EVENT, update)
  }, [])

  if (count === null) return null
  return (
    <button type="button" className="lab-open" aria-haspopup="dialog" onClick={openNotebook}>
      Lab notebook <span aria-hidden="true">·</span> {count} of {DISCOVERY_IDS.length}
    </button>
  )
}
