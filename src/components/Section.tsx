import type { ReactNode } from 'react'
import { Eyebrow } from './Blocks'
import { Reveal } from './Reveal'

interface SectionProps {
  id?: string
  eyebrow?: string
  title?: string
  intro?: string
  children: ReactNode
}

/** One band of a page: an optional small label, heading and intro, then the content. */
export function Section({ id, eyebrow, title, intro, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-24 px-6 py-12 md:py-16">
      <div className="mx-auto max-w-[1200px]">
        {title && (
          <Reveal className="mb-8 max-w-3xl md:mb-10">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-balance text-ink md:text-4xl">
              {title}
            </h2>
            {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  )
}
