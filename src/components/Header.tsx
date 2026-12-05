import { CONTACT, CONTACT_PATH, NAV, url } from '../site'
import { Brand } from './Brand'
import { ArrowIcon, CloseIcon, MenuIcon, MoonIcon, SunIcon } from './Icons'

function current(path: string, currentPath: string) {
  return path === currentPath ? 'page' : undefined
}

export function Header({ currentPath }: { currentPath: string }) {
  return (
    <header className="site-header on-dark">
      <div className="container site-header__inner">
        <Brand />

        <nav className="site-nav" aria-label="Main">
          <ul className="site-nav__list">
            {NAV.map((item) => (
              <li key={item.path}>
                <a
                  className="site-nav__link"
                  href={url(item.path)}
                  aria-current={current(item.path, currentPath)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__actions">
          <button className="icon-button theme-toggle" type="button" data-theme-toggle>
            <span className="visually-hidden" data-theme-label>
              Switch colour theme
            </span>
            <span className="theme-toggle__to-dark">
              <MoonIcon />
            </span>
            <span className="theme-toggle__to-light">
              <SunIcon />
            </span>
          </button>
          <a className="button button--small site-header__contact" href={url(CONTACT_PATH)}>
            Contact
          </a>
          <button
            className="icon-button menu-button"
            type="button"
            data-menu-open
            aria-haspopup="dialog"
            aria-controls="site-menu"
            aria-expanded="false"
          >
            <span className="visually-hidden">Open menu</span>
            <MenuIcon />
          </button>
        </div>
      </div>

      <dialog className="menu on-dark" id="site-menu" aria-label="Menu">
        <div className="menu__top">
          <Brand />
          <button className="icon-button" type="button" data-menu-close>
            <span className="visually-hidden">Close menu</span>
            <CloseIcon />
          </button>
        </div>
        <nav className="menu__nav" aria-label="Menu">
          <ul className="menu__list">
            {[{ label: 'Home', path: '' }, ...NAV, { label: 'Contact', path: CONTACT_PATH }].map(
              (item) => (
                <li key={item.path}>
                  <a
                    className="menu__link"
                    href={url(item.path)}
                    aria-current={current(item.path, currentPath)}
                  >
                    {item.label}
                    <ArrowIcon />
                  </a>
                </li>
              ),
            )}
          </ul>
        </nav>
        <div className="menu__foot">
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <a href={CONTACT.phones[0].href}>{CONTACT.phones[0].display}</a>
        </div>
      </dialog>
    </header>
  )
}
