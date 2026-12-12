import type { ReactNode } from 'react'
import { m } from 'framer-motion'
import { useReveal } from '../hooks/useReveal'

interface RevealProps {
  children: ReactNode
  className?: string
  as?: 'div' | 'li' | 'figure'
  /** Seconds to wait, so items in a row arrive one after another (see `stagger`). */
  delay?: number
}

const TAGS = { div: m.div, li: m.li, figure: m.figure } as const

/**
 * A block that arrives once, when it scrolls into view: it fades in and rises 16px in 0.4s.
 * Visitors who ask for reduced motion get the fade without the movement.
 */
export function Reveal({ children, className, as = 'div', delay }: RevealProps) {
  const reveal = useReveal<HTMLElement>({ delay })
  const Tag = TAGS[as] as typeof m.div
  return (
    <Tag className={className} {...(reveal as ReturnType<typeof useReveal<HTMLDivElement>>)}>
      {children}
    </Tag>
  )
}

/**
 * Delay for item `index` in a row or grid, capped so a whole row has arrived within 0.2s of
 * its first item. `step` is the time between two items.
 */
export function stagger(index: number, step = 0.05): number {
  return Math.min(index, 4) * step
}
