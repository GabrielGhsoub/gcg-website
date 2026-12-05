import type { ReactNode } from 'react'
import { url } from '../site'
import { Orbits } from './Orbits'
import { ArrowIcon } from './Icons'

/** A filled or outlined button that is a link. */
export function ButtonLink({
  href,
  outline,
  arrow,
  children,
}: {
  href: string
  outline?: boolean
  arrow?: boolean
  children: ReactNode
}) {
  return (
    <a className={`button${outline ? ' button--outline' : ''}`} href={href}>
      {children}
      {arrow && <ArrowIcon />}
    </a>
  )
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="text-link" href={href}>
      {children}
      <ArrowIcon />
    </a>
  )
}

export interface Point {
  title: string
  text: string
}

/** How many columns a list of points gets on a wide screen, so no row is left with one item. */
export function featureColumns(count: number): number {
  if (count === 6) return 3
  return Math.min(Math.max(count, 2), 5)
}

/** Titled points in columns. `numbered` shows 01, 02, ... for steps that happen in order. */
export function Features({ items, numbered }: { items: Point[]; numbered?: boolean }) {
  const List = numbered ? 'ol' : 'ul'
  return (
    <List className={`features features--${featureColumns(items.length)}`}>
      {items.map((item, index) => (
        <li className="feature" key={item.title} data-reveal>
          {numbered && (
            <span className="feature__number" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
          )}
          <h3 className="feature__title">{item.title}</h3>
          <p className="feature__text">{item.text}</p>
        </li>
      ))}
    </List>
  )
}

/** Name on the left, explanation on the right. */
export function Definitions({ items }: { items: Point[] }) {
  return (
    <ul className="definitions">
      {items.map((item) => (
        <li className="definition" key={item.title} data-reveal>
          <h3>{item.title}</h3>
          <p className="definition__text">{item.text}</p>
        </li>
      ))}
    </ul>
  )
}

interface PhotoProps {
  /** File name in public/images without size or extension, e.g. 'vr-classroom'. */
  name: string
  alt: string
  width: number
  height: number
  wide?: boolean
  /** Load at once (for a photo near the top of a page) instead of when scrolled to. */
  eager?: boolean
}

export function Photo({ name, alt, width, height, wide, eager }: PhotoProps) {
  return (
    <figure className={`photo${wide ? ' photo--wide' : ''}`} data-reveal>
      <img
        src={url(`images/${name}-960.webp`)}
        srcSet={`${url(`images/${name}-640.webp`)} 640w, ${url(`images/${name}-960.webp`)} 960w`}
        sizes="(min-width: 56rem) 36rem, 100vw"
        width={width}
        height={height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </figure>
  )
}

/** The closing band on the gradient: one sentence and the next step. */
export function Cta({
  title,
  text,
  children,
}: {
  title: string
  text?: string
  children: ReactNode
}) {
  return (
    <section className="cta on-dark">
      <Orbits />
      <div className="container cta__inner" data-reveal>
        <h2 className="cta__title">{title}</h2>
        {text && <p className="cta__text">{text}</p>}
        <div className="cta__actions">{children}</div>
      </div>
    </section>
  )
}
