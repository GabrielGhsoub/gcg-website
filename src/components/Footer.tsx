import { ArrowUpRight } from 'lucide-react'
import { CONTACT, CONTACT_PATH, NAV, SITE, SOCIALS, url } from '../site'
import { Brand } from './Brand'
import { BackToTop } from './chrome/BackToTop'
import { MotionToggle } from './chrome/MotionToggle'
import { FooterConstants } from './FooterConstants'
import { SmartLink } from './SmartLink'

// On hover a small gold marker slides in and the text makes room for it (chrome.css).
const LINK =
  'footer-link inline-flex min-h-11 items-center text-sm text-muted no-underline hover:text-ink'
const HEADING =
  'mb-1 font-display text-sm font-bold tracking-[0.1em] text-body uppercase sm:text-xs'

export function Footer() {
  return (
    <footer className="site-footer relative isolate border-t border-line px-6">
      <div className="mx-auto max-w-[1200px] pt-10 pb-8">
        {/* Phones: Explore and Follow side by side under the name, Contact below them. Tablets:
            the name across the top and the three lists in a row. Wide screens: one row. */}
        <div className="grid grid-cols-2 gap-8 border-b border-line pb-8 sm:grid-cols-3 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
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
                    <span className="footer-link-text">{item.label}</span>
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="order-last col-span-2 sm:order-none sm:col-span-1">
            <h2 className={HEADING}>Contact</h2>
            <ul>
              <li>
                <a href={`mailto:${CONTACT.email}`} className={LINK}>
                  <span className="footer-link-text">{CONTACT.email}</span>
                </a>
              </li>
              {CONTACT.phones.map((phone) => (
                <li key={phone.href}>
                  <a href={phone.href} className={LINK}>
                    <span className="footer-link-text">{phone.display}</span>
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
                    <span className="footer-link-text">{social.label}</span>
                    {/* These open another website: the arrow leaves and comes back. */}
                    <span className="footer-link-out" aria-hidden="true">
                      <ArrowUpRight size={14} />
                    </span>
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
          <div className="flex flex-wrap items-center gap-x-6">
            <SmartLink href={url('privacy/')} className={LINK}>
              <span className="footer-link-text">Privacy</span>
            </SmartLink>
            <SmartLink href={url('terms/')} className={LINK}>
              <span className="footer-link-text">Terms</span>
            </SmartLink>
            <MotionToggle />
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  )
}
