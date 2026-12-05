import { CONTACT, CONTACT_PATH, NAV, SITE, SOCIALS, url } from '../site'
import { Brand } from './Brand'

export function Footer() {
  return (
    <footer className="site-footer on-dark">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Brand full />
            <p className="site-footer__tagline">
              {SITE.tagline}. Science education and research, from Beirut.
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className="site-footer__title">Explore</h2>
            <ul className="site-footer__list">
              {[...NAV, { label: 'Contact', path: CONTACT_PATH }].map((item) => (
                <li key={item.path}>
                  <a href={url(item.path)}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="site-footer__title">Contact</h2>
            <ul className="site-footer__list">
              <li>
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </li>
              {CONTACT.phones.map((phone) => (
                <li key={phone.href}>
                  <a href={phone.href}>{phone.display}</a>
                </li>
              ))}
              <li>{CONTACT.address.join(', ')}</li>
            </ul>
          </div>

          <div>
            <h2 className="site-footer__title">Follow</h2>
            <ul className="site-footer__list">
              {SOCIALS.map((social) => (
                <li key={social.href}>
                  <a href={social.href} rel="noopener">
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>
            © {new Date().getFullYear()} {SITE.name}
          </p>
          <div className="site-footer__legal">
            <a href={url('privacy/')}>Privacy</a>
            <a href={url('terms/')}>Terms</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
