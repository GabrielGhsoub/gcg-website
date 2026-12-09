import { useEffect, useRef, useState } from 'react'
import { Rocket } from 'lucide-react'

/** How long the little launch plays before the rocket is back on its pad. */
const LAUNCH_MS = 1300
/** The rocket leaves first; the page follows it up a moment later. */
const LIFT_OFF_MS = 240

/**
 * The footer's way back up: a small rocket that takes off while the page glides to the top.
 * Keyboard focus follows to the start of the page content.
 */
export function BackToTop() {
  const [launched, setLaunched] = useState(false)
  const landing = useRef(0)
  const liftOff = useRef(0)

  useEffect(
    () => () => {
      window.clearTimeout(landing.current)
      window.clearTimeout(liftOff.current)
    },
    [],
  )

  const launch = () => {
    window.clearTimeout(landing.current)
    window.clearTimeout(liftOff.current)
    document.getElementById('main-content')?.focus({ preventScroll: true })

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    setLaunched(true)
    landing.current = window.setTimeout(() => setLaunched(false), LAUNCH_MS)
    liftOff.current = window.setTimeout(
      () => window.scrollTo({ top: 0, behavior: 'smooth' }),
      LIFT_OFF_MS,
    )
  }

  return (
    <button
      type="button"
      onClick={launch}
      data-launched={launched ? '' : undefined}
      className="back-to-top inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-muted hover:text-ink"
    >
      <span className="back-to-top-pad" aria-hidden="true">
        <Rocket size={16} className="back-to-top-rocket" />
        <span className="back-to-top-spark" />
        <span className="back-to-top-spark" />
        <span className="back-to-top-spark" />
      </span>
      Back to top
    </button>
  )
}
