import { createContext, useContext, type ReactNode } from 'react'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { url } from '../site'
import { Orbits } from './Orbits'
import { Reveal, stagger } from './Reveal'
import { SmartLink } from './SmartLink'

/** True inside the gradient contact card, where buttons and text switch to their light form. */
const OnGradient = createContext(false)

/** Small uppercase label above a heading. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="font-display text-[0.8125rem] font-bold tracking-[0.1em] text-accent uppercase">
      {children}
    </p>
  )
}

interface ButtonLinkProps {
  href: string
  children: ReactNode
  /** Outline instead of filled. */
  outline?: boolean
  /** Add an arrow that nudges forward on hover. */
  arrow?: boolean
}

/** A pill-shaped link that looks like a button. */
export function ButtonLink({ href, children, outline, arrow }: ButtonLinkProps) {
  const onGradient = useContext(OnGradient)
  const look = onGradient
    ? outline
      ? 'border-white/40 text-white hover:border-white'
      : 'border-white bg-white text-navy hover:border-[#e6e8f4] hover:bg-[#e6e8f4]'
    : outline
      ? 'border-line-strong text-ink hover:border-ink'
      : 'border-primary bg-primary text-on-primary hover:border-primary-hover hover:bg-primary-hover'

  return (
    <SmartLink
      href={href}
      className={cn(
        'group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-6 font-display text-base font-bold no-underline transition-colors duration-200',
        look,
      )}
    >
      {children}
      {arrow && (
        <ArrowRight
          size={16}
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:translate-x-0.5"
        />
      )}
    </SmartLink>
  )
}

/** A text link that ends in an arrow. */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <SmartLink
      href={href}
      className="group inline-flex min-h-11 items-center gap-2 font-medium text-ink no-underline transition-colors duration-200 hover:text-accent"
    >
      {children}
      <ArrowRight
        size={16}
        aria-hidden="true"
        className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
      />
    </SmartLink>
  )
}

/** The card every list on the site is made of: a hairline, a raised surface, a quiet hover. */
export const CARD =
  'rounded-xl border border-line bg-surface transition-colors duration-200 hover:border-line-strong'

export interface Feature {
  title: string
  text: string
  icon?: LucideIcon
}

const COLUMNS: Record<number, string> = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
  5: 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
  6: 'sm:grid-cols-2 lg:grid-cols-3',
}

/** A grid of cards. `numbered` shows 1, 2, 3 for steps; otherwise a card can carry an icon. */
export function Features({ items, numbered }: { items: Feature[]; numbered?: boolean }) {
  const List = numbered ? 'ol' : 'ul'
  return (
    <List className={cn('grid gap-4', COLUMNS[items.length] ?? COLUMNS[3])}>
      {items.map((item, index) => {
        const Icon = item.icon
        return (
          <Reveal as="li" key={item.title} delay={stagger(index)} className={cn(CARD, 'p-5')}>
            {numbered ? (
              <span
                aria-hidden="true"
                className="block font-display text-2xl leading-none font-extrabold text-accent"
              >
                {index + 1}
              </span>
            ) : (
              Icon && <Icon size={22} aria-hidden="true" className="text-accent" />
            )}
            <h3
              className={cn(
                'font-display text-lg leading-snug font-bold text-ink',
                (numbered || Icon) && 'mt-3',
              )}
            >
              {item.title}
            </h3>
            <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">{item.text}</p>
          </Reveal>
        )
      })}
    </List>
  )
}

/** A ruled list of terms and their descriptions. */
export function Definitions({ items }: { items: Feature[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item, index) => (
        <Reveal
          as="li"
          key={item.title}
          delay={stagger(index)}
          className="grid gap-x-10 gap-y-1 py-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
        >
          <h3 className="font-display text-lg leading-snug font-bold text-ink">{item.title}</h3>
          <p className="leading-relaxed text-muted">{item.text}</p>
        </Reveal>
      ))}
    </ul>
  )
}

interface PhotoProps {
  /** File name in public/images, without the size and extension. */
  name: string
  alt: string
  width: number
  height: number
  /** Load at once (for a photo near the top of a page). */
  eager?: boolean
}

/** A photo in a rounded frame, served in two sizes. */
export function Photo({ name, alt, width, height, eager }: PhotoProps) {
  return (
    <Reveal as="figure" className="overflow-hidden rounded-xl border border-line bg-sunken">
      <img
        src={url(`images/${name}-960.webp`)}
        srcSet={`${url(`images/${name}-640.webp`)} 640w, ${url(`images/${name}-960.webp`)} 960w`}
        sizes="(min-width: 768px) 560px, 100vw"
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="block h-auto w-full"
      />
    </Reveal>
  )
}

/** Two columns side by side on wide screens, stacked on phones. */
export function Split({ children, top }: { children: ReactNode; top?: boolean }) {
  return (
    <div
      className={cn('grid gap-8 md:grid-cols-2 md:gap-14', top ? 'items-start' : 'items-center')}
    >
      {children}
    </div>
  )
}

/** The text column of a Split: small label, heading, then paragraphs. */
export function SplitText({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string
  title: string
  children?: ReactNode
}) {
  return (
    <Reveal>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-balance text-ink md:text-4xl">
        {title}
      </h2>
      {children && <div className="[&>p]:mt-4 [&>p]:leading-relaxed">{children}</div>}
    </Reveal>
  )
}

/** The closing card of a page, on the GCG gradient. */
export function Cta({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <section className="px-6 py-12 md:py-20">
      <Reveal className="relative isolate mx-auto max-w-[1200px] overflow-hidden rounded-2xl border border-white/10 bg-brand-gradient p-8 text-white md:p-14">
        <Orbits
          electrons={false}
          className="pointer-events-none absolute top-[-9rem] right-[-9rem] -z-10 h-[30rem] w-[30rem] text-white/15"
        />
        <h2 className="max-w-3xl font-display text-3xl font-extrabold tracking-tight text-balance md:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#c9cce6]">{text}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <OnGradient.Provider value={true}>{children}</OnGradient.Provider>
        </div>
      </Reveal>
    </section>
  )
}
