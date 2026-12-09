import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { Eyebrow } from './Blocks'
import { Orbits } from './Orbits'

/** The science drawing behind a page's headline. */
export type HeroScene = 'atom' | 'wave' | 'solid' | 'helix' | 'field' | 'signal' | 'lost' | 'orbits'

interface HeroProps {
  eyebrow?: string
  title: string
  /** One word or phrase of the title to set in gold. */
  accent?: string
  lead: string
  /** The drawing behind the headline; plain orbits when left out. */
  scene?: HeroScene
  /** The home page gets the largest headline. */
  home?: boolean
  /** Buttons under the lead. */
  children?: ReactNode
  /** Extra content between the lead and the buttons. */
  aside?: ReactNode
}

function withAccent(title: string, accent?: string): ReactNode {
  if (!accent || !title.includes(accent)) return title
  const [before, after] = title.split(accent)
  return (
    <>
      {before}
      <span className="text-accent-display">{accent}</span>
      {after}
    </>
  )
}

/**
 * The top of every page: a large headline on the page itself, with the orbits of the GCG atom
 * turning slowly behind it. Nothing here waits for an animation: the headline is the first
 * thing a visitor sees.
 */
export function Hero({ eyebrow, title, accent, lead, home, children, aside }: HeroProps) {
  return (
    <section className="relative isolate overflow-hidden px-6 pt-28 pb-10 md:pt-36 md:pb-16">
      <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0 -z-10" />
      <Orbits
        alive
        className="hero-orbits pointer-events-none absolute top-[-7rem] right-[-17rem] -z-10 h-[38rem] w-[38rem] md:top-[-6rem] md:right-[-12rem] md:h-[46rem] md:w-[46rem] xl:right-[-6rem]"
      />
      <div className="mx-auto w-full max-w-[1200px]">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1
          className={cn(
            'max-w-4xl font-display font-extrabold tracking-tight text-balance text-ink',
            eyebrow && 'mt-3',
            home ? 'text-[length:var(--text-display)]' : 'text-[length:var(--text-title)]',
            // After the size, which would otherwise reset it.
            'leading-[1.08]',
          )}
        >
          {withAccent(title, accent)}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted md:text-xl">{lead}</p>
        {aside}
        {children && <div className="mt-7 flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </section>
  )
}
