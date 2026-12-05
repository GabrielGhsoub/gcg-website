import type { ReactNode } from 'react'

interface SectionProps {
  id?: string
  /** White (or, in dark mode, lifted) background, to set a section apart from its neighbours. */
  surface?: boolean
  eyebrow?: string
  title?: string
  intro?: string
  children: ReactNode
}

export function Section({ id, surface, eyebrow, title, intro, children }: SectionProps) {
  return (
    <section id={id} className={`section${surface ? ' section--surface' : ''}`}>
      <div className="container">
        {title && (
          <div className="section__head" data-reveal>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2>{title}</h2>
            {intro && <p className="section__intro">{intro}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}
