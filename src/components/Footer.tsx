import { CONTACT, CONTACT_PATH, NAV, SITE, SOCIALS, url } from '../site'
import { Brand } from './Brand'
import { FooterConstants } from './FooterConstants'
import { SmartLink } from './SmartLink'

const LINK =
  'inline-flex min-h-11 items-center text-sm text-muted no-underline transition-colors duration-200 hover:text-ink'
const HEADING = 'mb-1 font-display text-xs font-bold tracking-[0.1em] text-body uppercase'

export function Footer() {
  return (
    <footer className="border-t border-line px-6">
      <div className="mx-auto max-w-[1200px] pt-10 pb-8">
        <div className="grid gap-8 border-b border-line pb-8 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
          <div>
            <Brand full />
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
              {SITE.tagline}. Science education and research, from Beirut.
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className={HEADING}>Explore</h2>
            <ul>
              {[...NAV, { label: 'Contact', path: CONTACT_PATH }].map((item) => (
                <li key={item.path}>
                  <SmartLink href={url(item.path)} className={LINK}>
                    {item.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className={HEADING}>Contact</h2>
            <ul>
              <li>
                <a href={`mailto:${CONTACT.email}`} className={LINK}>
                  {CONTACT.email}
                </a>
              </li>
              {CONTACT.phones.map((phone) => (
                <li key={phone.href}>
                  <a href={phone.href} className={LINK}>
                    {phone.display}
                  </a>
                </li>
              ))}
              <li className="py-2.5 text-sm text-muted">{CONTACT.address.join(', ')}</li>
            </ul>
          </div>

          <div>
            <h2 className={HEADING}>Follow</h2>
            <ul>
              {SOCIALS.map((social) => (
                <li key={social.href}>
                  <SmartLink href={social.href} className={LINK}>
                    {social.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <FooterConstants />

        <div className="flex flex-wrap items-center justify-between gap-x-6 pt-4 text-sm text-muted">
          {/* The year is read in the browser too, so a page built in December stays right. */}
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {SITE.name}
          </p>
          <div className="flex gap-6">
            <SmartLink href={url('privacy/')} className={LINK}>
              Privacy
            </SmartLink>
            <SmartLink href={url('terms/')} className={LINK}>
              Terms
            </SmartLink>
          </div>
        </div>
      </div>
    </footer>
  )
}
