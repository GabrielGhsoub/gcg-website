import type { ReactNode } from 'react'
import { useEnter } from '../hooks/useEnter'
import { cn } from '../lib/cn'
import { Eyebrow } from './Blocks'

/**
 * The surface a section sits on.
 * - `plain`: the page itself.
 * - `paper`: a soft sheet, a little darker than the page.
 * - `navy`: the GCG gradient from edge to edge, with light text. Once or twice per page.
 *
 * A tone re-declares the colour tokens on the section (sections.css), so everything inside
 * (cards, text, hairlines, buttons) adapts without knowing where it is.
 */
export type SectionTone = 'plain' | 'paper' | 'navy'

/**
 * Where the header goes on wide screens: above the content (`stack`), or in a narrow column
 * on the left that stays in view while the content scrolls past (`side`).
 */
export type SectionLayout = 'stack' | 'side'

interface SectionProps {
  id?: string
  eyebrow?: string
  title?: string
  intro?: string
  tone?: SectionTone
  layout?: SectionLayout
  children: ReactNode
}

/**
 * One band of a page: the small label, a heading and an intro (all optional), then the
 * content. The header fades in and rises a few pixels once, when it scrolls into view.
 */
export function Section({
  id,
  eyebrow,
  title,
  intro,
  tone = 'plain',
  layout = 'stack',
  children,
}: SectionProps) {
  const enter = useEnter<HTMLDivElement>()
  const side = layout === 'side' && Boolean(title)
  const hasHead = Boolean(eyebrow) || Boolean(title)

  return (
    <section id={id} className={cn('section', `section--${tone}`, side && 'section--side')}>
      <div className="section-inner">
        {hasHead && (
          <div className={cn('sec-head', !title && 'sec-head--bare')} {...enter}>
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            {title && <h2 className="sec-title">{title}</h2>}
            {title && intro && <p className="sec-intro">{intro}</p>}
          </div>
        )}
        <div className="sec-body">{children}</div>
      </div>
    </section>
  )
}
