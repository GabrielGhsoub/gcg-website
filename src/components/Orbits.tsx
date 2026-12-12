const ORBIT = 'M 15 300 A 285 112 0 1 1 585 300 A 285 112 0 1 1 15 300'
const TILTS = [-28, 32, 92]

/** Three still orbit lines, after the atom in the GCG mark, in the colour of the text around them. */
export function Orbits({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 600 600"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {TILTS.map((tilt) => (
        <g key={tilt} transform={`rotate(${tilt} 300 300)`}>
          <path d={ORBIT} stroke="currentColor" strokeWidth="1.25" />
        </g>
      ))}
    </svg>
  )
}
