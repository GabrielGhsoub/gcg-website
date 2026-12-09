import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

/** The small science drawings that sit in the margin of a section. */
export type Glyph = 'hexagon' | 'wave' | 'pendulum' | 'lens' | 'triangle' | 'orbit'

const GOLD = 'var(--color-gold)'

/* Every drawing lives in a 120 by 120 box and is stroked in the colour of its wrapper. */
const DRAWINGS: Record<Glyph, ReactNode> = {
  // A benzene ring.
  hexagon: (
    <>
      <path d="M60 14 99.8 37v46L60 106 20.2 83V37Z" />
      <circle cx="60" cy="60" r="25" />
      <circle cx="60" cy="14" r="3.5" fill={GOLD} stroke="none" />
    </>
  ),
  // One and a half periods of a sine wave on its axis.
  wave: (
    <>
      <path d="M4 60h112" strokeDasharray="2 5" />
      <path d="M6 60c9-40 27-40 36 0s27 40 36 0 27-40 36 0" />
      <circle cx="24" cy="30" r="3.5" fill={GOLD} stroke="none" />
    </>
  ),
  // A pendulum under its support, with the arc it sweeps.
  pendulum: (
    <>
      <path d="M34 16h52M40 16l6-6M52 16l6-6M64 16l6-6M76 16l6-6" />
      <path d="M60 16v80M30 90a80 80 0 0 0 60 0" strokeDasharray="2 5" />
      <g className="decor-swing">
        <path d="M60 16v72" />
        <circle cx="60" cy="96" r="8" fill={GOLD} stroke="none" />
      </g>
    </>
  ),
  // Parallel rays brought to a focus by a converging lens.
  lens: (
    <>
      <path d="M4 60h112" strokeDasharray="2 5" />
      <path d="M56 14q20 46 0 92-20-46 0-92Z" />
      <path d="M6 34h50l48 26M6 86h50l48-26" />
      <circle cx="104" cy="60" r="3.5" fill={GOLD} stroke="none" />
    </>
  ),
  // A right triangle with its right angle and one acute angle marked.
  triangle: (
    <>
      <path d="M16 100h88V40Z" />
      <path d="M92 100V88h12M40 100a24 24 0 0 0-4.2-13.5" />
      <circle cx="104" cy="40" r="3.5" fill={GOLD} stroke="none" />
    </>
  ),
  // Three orbits and one electron, after the atom in the GCG mark.
  orbit: (
    <>
      <ellipse cx="60" cy="60" rx="52" ry="20" transform="rotate(-30 60 60)" />
      <ellipse cx="60" cy="60" rx="52" ry="20" transform="rotate(30 60 60)" />
      <ellipse cx="60" cy="60" rx="52" ry="20" transform="rotate(90 60 60)" />
      <circle cx="105" cy="34" r="3.5" fill={GOLD} stroke="none" />
    </>
  ),
}

interface SectionDecorProps {
  glyph: Glyph
  /** A large, faint watermark in the corner instead of a small drawing in the margin. */
  mark?: boolean
}

/**
 * A line drawing beside a section. It drifts at its own speed and turns a little as the page
 * scrolls (sections.css, where the browser supports scroll-driven animations); otherwise it
 * simply sits there. Decoration only: hidden from assistive technology.
 */
export function SectionDecor({ glyph, mark }: SectionDecorProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('sec-decor', mark ? 'sec-decor--mark' : 'sec-decor--margin')}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
        className={`sec-decor-svg sec-decor-svg--${glyph}`}
      >
        {DRAWINGS[glyph]}
      </svg>
    </span>
  )
}
