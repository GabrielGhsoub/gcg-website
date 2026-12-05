import type { ReactNode } from 'react'
import { Orbits } from './Orbits'

interface HeroProps {
  eyebrow: string
  title: string
  lead?: string
  variant?: 'home' | 'compact'
  children?: ReactNode
}

/** The gradient band that opens every page. `children` are the buttons. */
export function Hero({ eyebrow, title, lead, variant, children }: HeroProps) {
  return (
    <section className={`hero on-dark${variant ? ` hero--${variant}` : ''}`}>
      <Orbits />
      <div className="container hero__inner">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="hero__title">{title}</h1>
        {lead && <p className="hero__lead">{lead}</p>}
        {children && <div className="hero__actions">{children}</div>}
      </div>
    </section>
  )
}
