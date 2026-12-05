import { cn } from '../lib/cn'
import { SITE, url } from '../site'
import { SmartLink } from './SmartLink'

/**
 * The atom mark with the company name; links to the home page.
 * In the top bar the full name gives way to "GCG" on small screens; `full` always shows it.
 */
export function Brand({ full, onClick }: { full?: boolean; onClick?: () => void }) {
  return (
    <SmartLink
      href={url()}
      onClick={onClick}
      aria-label={`${SITE.name}, home`}
      className="inline-flex min-h-11 items-center gap-2.5 text-ink no-underline transition-opacity duration-200 hover:opacity-75"
    >
      <span className="gcg-mark h-8 w-8 shrink-0" aria-hidden="true" />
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
