import { useId } from 'react'

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315]

/**
 * The theme button's icon: one drawing that is a moon in the light theme and a sun in the dark
 * one (it shows where the button leads). Both shapes are in the HTML and CSS picks one from the
 * theme on <html>, so the right icon is there before the app starts; a change of theme then
 * morphs one into the other (see chrome.css).
 */
export function ThemeOrb() {
  const maskId = useId()
  return (
    <svg
      className="theme-orb"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <mask id={maskId}>
        <rect width="24" height="24" fill="#fff" />
        {/* The bite that turns the disc into a crescent. */}
        <circle className="theme-orb-bite" cx="24" cy="10" r="6" fill="#000" />
      </mask>
      <circle
        className="theme-orb-body"
        cx="12"
        cy="12"
        r="5"
        fill="currentColor"
        mask={`url(#${maskId})`}
      />
      <g className="theme-orb-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {RAYS.map((angle) => (
          <line
            key={angle}
            x1="12"
            y1="1.5"
            x2="12"
            y2="3.5"
            transform={`rotate(${angle} 12 12)`}
          />
        ))}
      </g>
    </svg>
  )
}
