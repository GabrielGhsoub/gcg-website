import type { ReactNode } from 'react'
import { m } from 'framer-motion'
import { useReveal } from '../hooks/useReveal'

interface RevealProps {
  children: ReactNode
  className?: string
  as?: 'div' | 'li' | 'figure'
  /** Seconds to wait, so items in a row arrive one after another. */
  delay?: number
}

const TAGS = { div: m.div, li: m.li, figure: m.figure } as const

/**
 * The site's single motion pattern: a block fades in and rises 16px in 0.4s, once, when it
 * scrolls into view. Visitors who ask for reduced motion get the fade without the movement.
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

/** Delay for item `index` in a row or grid, capped so long lists do not drag. */
export function stagger(index: number): number {
  return Math.min(index, 5) * 0.06
}
