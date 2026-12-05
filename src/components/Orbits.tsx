/** Orbit lines drawn after the atom in the GCG mark: the one decoration used on the gradient. */
export function Orbits() {
  return (
    <svg className="orbits" viewBox="0 0 600 600" fill="none" aria-hidden="true" focusable="false">
      <g className="orbits__spin" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.16">
        <ellipse cx="300" cy="300" rx="285" ry="112" transform="rotate(-28 300 300)" />
        <ellipse cx="300" cy="300" rx="285" ry="112" transform="rotate(32 300 300)" />
        <ellipse cx="300" cy="300" rx="285" ry="112" transform="rotate(92 300 300)" />
        <circle className="orbits__dot" cx="93" cy="126" r="7" fill="#ba9d6c" stroke="none" />
        <circle
          className="orbits__dot"
          cx="547"
          cy="410"
          r="5"
          fill="currentColor"
          fillOpacity="0.5"
          stroke="none"
        />
      </g>
    </svg>
  )
}
