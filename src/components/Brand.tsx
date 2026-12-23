import { usePageChanges } from '../hooks/usePageChanges'
import { cn } from '../lib/cn'
import { SITE, url } from '../site'
import { SmartLink } from './SmartLink'

/**
 * The atom mark with the company name; links to the home page.
 * In the top bar the full name gives way to "GCG" on small screens; `full` always shows it.
 * The atom turns under the pointer or keyboard focus, and once on every change of page.
 */
export function Brand({ full, onClick }: { full?: boolean; onClick?: () => void }) {
  const pageChanges = usePageChanges()
  // Two names for the same turn: a new name is what makes CSS play it again, without
  // replacing the element.
  const turn = pageChanges === 0 ? undefined : pageChanges % 2 ? 'brand-turn-a' : 'brand-turn-b'

  return (
    <SmartLink
      href={url()}
      onClick={onClick}
      // Starts with the letters shown on a phone, so voice control finds it by what is seen.
      aria-label={`${SITE.shortName}, ${SITE.name}, home`}
      className="brand inline-flex min-h-11 items-center gap-2.5 text-ink no-underline"
    >
      <span className="brand-atom h-8 w-8 shrink-0" aria-hidden="true">
        <span className={cn('gcg-mark h-8 w-8', turn)} />
      </span>
      <span
        className={cn(
          'font-display text-[0.8125rem] font-extrabold tracking-[0.08em] uppercase',
          !full && 'hidden lg:inline',
        )}
      >
        {SITE.name}
      </span>
      {!full && (
        <span className="font-display text-lg font-extrabold tracking-[0.04em] lg:hidden">
          {SITE.shortName}
        </span>
      )}
    </SmartLink>
  )
}
