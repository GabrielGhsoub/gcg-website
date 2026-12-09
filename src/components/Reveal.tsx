import type { CSSProperties, ReactNode } from 'react'
import { m } from 'framer-motion'
import { usePointerGlow } from '../hooks/usePointerGlow'
import { useReveal, type RevealVariant } from '../hooks/useReveal'

export type { RevealVariant }

interface RevealProps {
  children: ReactNode
  className?: string
  as?: 'div' | 'li' | 'figure'
  /** Seconds to wait, so items in a row arrive one after another. */
  delay?: number
  /** How the block arrives (see useReveal); the plain fade-and-rise when left out. */
  variant?: RevealVariant
  /** Inline style, for the custom properties a block's parts read (their place in a row). */
  style?: CSSProperties
}

const TAGS = { div: m.div, li: m.li, figure: m.figure } as const

/**
 * A block that arrives once, when it scrolls into view. Without a `variant` it fades in and
 * rises 16px in 0.4s; the variants are a longer rise, a scale, a blur that sharpens, a wipe
 * and a plain fade. Visitors who ask for reduced motion get the fade without the movement.
 */
export function Reveal({ children, className, as = 'div', delay, variant, style }: RevealProps) {
  const reveal = useReveal<HTMLElement>({ delay, variant })
  // Cards are often a Reveal themselves, or sit in one: this is where their glow is fed.
  usePointerGlow()
  const Tag = TAGS[as] as typeof m.div
  return (
    <Tag
      className={className}
      style={style}
      {...(reveal as ReturnType<typeof useReveal<HTMLDivElement>>)}
    >
      {children}
    </Tag>
  )
}

/**
 * Delay for item `index` in a row or grid, capped so long lists do not drag. `step` is the
 * time between two items.
 */
export function stagger(index: number, step = 0.06): number {
  return Math.min(index, 5) * step
}
