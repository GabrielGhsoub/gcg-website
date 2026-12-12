import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'

const ORBIT = 'M 15 300 A 285 112 0 1 1 585 300 A 285 112 0 1 1 15 300'
const TILTS = [-28, 32, 92]
/** Seconds for one trip round. The orbits are the same size, so both electrons take as long. */
const YEAR = 30

/**
 * Orbit lines drawn after the atom in the GCG mark, in the colour of the text around them.
 * With `alive`, the drawing turns very slowly and two electrons travel along their orbits.
 * Visitors who ask for reduced motion get the still drawing, and the footer's "pause motion"
 * control (data-motion="paused" on <html>) stops it where it is.
 */
export function Orbits({
  className,
  alive,
  electrons = true,
}: {
  className?: string
  alive?: boolean
  /** Draw the two electrons. */
  electrons?: boolean
}) {
  const reduced = useReducedMotion()
  const moving = Boolean(alive) && !reduced
  const svg = useRef<SVGSVGElement>(null)

  // The electrons are moved by the SVG itself, which CSS cannot pause: do it from here.
  useEffect(() => {
    const drawing = svg.current
    if (!drawing || !moving || !electrons) return
    const root = document.documentElement
    const follow = () => {
      if (root.dataset.motion === 'paused') drawing.pauseAnimations()
      else drawing.unpauseAnimations()
    }
    follow()
    const watcher = new MutationObserver(follow)
    watcher.observe(root, { attributes: true, attributeFilter: ['data-motion'] })
    return () => watcher.disconnect()
  }, [moving, electrons])

  return (
    <svg
      ref={svg}
      className={cn(className, moving && 'orbits-turn')}
      viewBox="0 0 600 600"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g>
        {TILTS.map((tilt) => (
          <g key={tilt} transform={`rotate(${tilt} 300 300)`}>
            <path d={ORBIT} stroke="currentColor" strokeWidth="1.25" />
          </g>
        ))}
        {electrons && (
          <>
            <g transform={`rotate(${TILTS[0]} 300 300)`}>
              <circle r="7" fill="#ba9d6c" cx={moving ? 0 : 585} cy={moving ? 0 : 300}>
                {moving && <animateMotion dur={`${YEAR}s`} repeatCount="indefinite" path={ORBIT} />}
              </circle>
            </g>
            <g transform={`rotate(${TILTS[1]} 300 300)`}>
              <circle r="5" fill="currentColor" cx={moving ? 0 : 585} cy={moving ? 0 : 300}>
                {moving && (
                  <animateMotion
                    dur={`${YEAR}s`}
                    begin={`-${YEAR * 0.4}s`}
                    repeatCount="indefinite"
                    path={ORBIT}
                  />
                )}
              </circle>
            </g>
          </>
        )}
      </g>
    </svg>
  )
}
