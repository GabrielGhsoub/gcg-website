import { SITE, url } from '../site'

/**
 * The atom mark with the company name; links to the home page.
 * In the header the full name gives way to "GCG" on small screens; `full` always shows it.
 */
export function Brand({ full }: { full?: boolean }) {
  return (
    <a
      className={`brand${full ? ' brand--full' : ''}`}
      href={url()}
      aria-label={`${SITE.name}, home`}
    >
      <img className="brand__mark" src={url('gcg-mark.svg')} alt="" width="36" height="36" />
      <span className="brand__name brand__name--full">{SITE.name}</span>
      {!full && <span className="brand__name brand__name--short">{SITE.shortName}</span>}
    </a>
  )
}
