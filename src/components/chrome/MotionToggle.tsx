import { useEffect } from 'react'
import { Pause, Play } from 'lucide-react'
import { restoreMotionPaused, setMotionPaused, useMotionPaused } from '../../hooks/useMotionPaused'

/**
 * A toggle: its name is always "Pause motion" and `aria-pressed` says whether motion is
 * paused, so a screen reader never hears "Play motion, pressed". The icon shows what a click
 * will do. Stops and restarts everything on the site that moves by itself for longer than a moment
 * (turning orbits, travelling electrons, the scenes behind the headlines). The page's HTML
 * always says "Pause motion"; a choice saved on an earlier visit is applied once the page is
 * alive.
 */
export function MotionToggle() {
  const paused = useMotionPaused()

  useEffect(restoreMotionPaused, [])

  const Icon = paused ? Play : Pause
  return (
    <button
      type="button"
      onClick={() => setMotionPaused(!paused)}
      aria-pressed={paused}
      className="motion-toggle inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-muted hover:text-ink"
    >
      <Icon size={14} aria-hidden="true" />
      Pause motion
    </button>
  )
}
