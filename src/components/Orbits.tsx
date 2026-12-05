import { useEffect, useState } from 'react'

const ORBIT = 'M 15 300 A 285 112 0 1 1 585 300 A 285 112 0 1 1 15 300'
const TILTS = [-28, 32, 92]

/** True once the browser reports that the visitor asked for reduced motion. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return reduced
}

/**
 * Orbit lines drawn after the atom in the GCG mark: the one decoration of the site.
 * With `alive`, the drawing turns very slowly and two electrons travel along their orbits.
 * Visitors who ask for reduced motion get the still drawing.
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

  return (
    <svg
      className={className}
      viewBox="0 0 600 600"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g className={moving ? 'orbits-spin' : undefined}>
        {TILTS.map((tilt) => (
          <g key={tilt} transform={`rotate(${tilt} 300 300)`}>
            <path d={ORBIT} stroke="currentColor" strokeWidth="1.25" />
          </g>
        ))}
        {electrons && (
          <>
            <g transform={`rotate(${TILTS[0]} 300 300)`}>
              <circle r="7" fill="#ba9d6c" cx={moving ? 0 : 585} cy={moving ? 0 : 300}>
                {moving && <animateMotion dur="26s" repeatCount="indefinite" path={ORBIT} />}
              </circle>
            </g>
            <g transform={`rotate(${TILTS[1]} 300 300)`}>
              <circle r="5" fill="currentColor" cx={moving ? 0 : 585} cy={moving ? 0 : 300}>
                {moving && (
                  <animateMotion dur="34s" begin="-12s" repeatCount="indefinite" path={ORBIT} />
                )}
              </circle>
            </g>
          </>
        )}
      </g>
    </svg>
  )
}
