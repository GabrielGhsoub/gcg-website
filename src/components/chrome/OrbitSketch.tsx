import { useEffect, useRef, type CSSProperties } from 'react'
import { useMotionPaused } from '../../hooks/useMotionPaused'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'

const ORBIT = 'M 20 200 A 180 70 0 1 1 380 200 A 180 70 0 1 1 20 200'
const TILTS = [-30, 30, 90]

/**
 * A small pencil drawing of the GCG atom for the menu and the footer: three orbits that draw
 * themselves, a nucleus and one gold electron. It turns very slowly; `offScreen` stops it, and
 * so does the "Pause motion" button. Visitors who ask for reduced motion get the still drawing.
 */
export function OrbitSketch({ className, offScreen }: { className?: string; offScreen?: boolean }) {
  const reduced = useReducedMotion()
  const motionPaused = useMotionPaused()
  const moving = !reduced
  const paused = Boolean(offScreen) || motionPaused
  const svgRef = useRef<SVGSVGElement>(null)

  // The electron is moved by the SVG itself, which only the SVG can pause.
  useEffect(() => {
    const svg = svgRef.current
    if (!svg || !moving) return
    if (paused) svg.pauseAnimations()
    else svg.unpauseAnimations()
  }, [paused, moving])

  return (
    <svg
      ref={svgRef}
      className={cn('orbit-sketch', className)}
      data-paused={paused ? '' : undefined}
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g className={moving ? 'orbit-sketch-spin' : undefined}>
        {TILTS.map((tilt, index) => (
          <g key={tilt} transform={`rotate(${tilt} 200 200)`}>
            <path
              className="orbit-sketch-line"
              style={{ '--i': index } as CSSProperties}
              d={ORBIT}
              pathLength={1}
              stroke="currentColor"
              strokeWidth="1.25"
            />
          </g>
        ))}
        <circle className="orbit-sketch-nucleus" cx="200" cy="200" r="5" fill="currentColor" />
        <g transform={`rotate(${TILTS[0]} 200 200)`}>
          {/* Standing still, the electron rests at the left end of its orbit, in view. */}
          <circle r="5.5" fill="#ba9d6c" cx={moving ? 0 : 20} cy={moving ? 0 : 200}>
            {moving && <animateMotion dur="16s" repeatCount="indefinite" path={ORBIT} />}
          </circle>
        </g>
      </g>
    </svg>
  )
}
