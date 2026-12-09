import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, m } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { usePageChanges } from '../hooks/usePageChanges'
import { useTheme } from '../hooks/useTheme'
import { cn } from '../lib/cn'
import { CONTACT, CONTACT_PATH, NAV, url } from '../site'
import { Brand } from './Brand'
import { MenuIcon } from './chrome/MenuIcon'
import { OrbitSketch } from './chrome/OrbitSketch'
import { ThemeOrb } from './chrome/ThemeOrb'
import { SmartLink } from './SmartLink'

const MENU_LINKS = [{ label: 'Home', path: '' }, ...NAV, { label: 'Contact', path: CONTACT_PATH }]

// The current page's underline slides over from the link of the page before.
const INDICATOR_SLIDE: KeyframeAnimationOptions = {
  duration: 450,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
}
// The phone menu slides in from the right over a backdrop; its links arrive one by one.
const DRAWER_TRANSITION = { type: 'spring' as const, stiffness: 300, damping: 30 }
const DRAWER_HIDDEN = { x: '100%' }
const DRAWER_SHOWN = { x: 0 }
const BACKDROP_HIDDEN = { opacity: 0 }
const BACKDROP_SHOWN = { opacity: 1 }
const BACKDROP_TRANSITION = { duration: 0.2 }
// Each link springs in a little after the one above it, and all leave together.
const LINK_HIDDEN = { opacity: 0, x: 32 }
const LINK_SHOWN = { opacity: 1, x: 0 }
const LINK_GONE = { opacity: 0, x: 32, transition: { duration: 0.15 } }
const LINK_TRANSITIONS = MENU_LINKS.map((_, index) => ({
  type: 'spring' as const,
  stiffness: 320,
  damping: 26,
  delay: 0.06 + index * 0.045,
}))

const FOCUSABLE = 'a[href], button:not([disabled])'

const currentPathOf = (pathname: string) => pathname.replace(/^\/+|\/+$/g, '')

function ThemeButton({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  // The new theme spreads over the page from the middle of the button.
  const toggleFromHere = (event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    toggleTheme({ x: box.left + box.width / 2, y: box.top + box.height / 2 })
  }
  return (
    <button
      type="button"
      onClick={toggleFromHere}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'theme-button flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full text-muted transition-colors duration-200 hover:bg-sunken hover:text-ink',
        className,
      )}
    >
      {/* Moon and sun are both in the HTML; the theme set before first paint shows one. */}
      <ThemeOrb />
    </button>
  )
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const pageChanges = usePageChanges()
  const drawerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const previousPath = useRef(currentPathOf(pathname))
  const openButtonRef = useRef<HTMLButtonElement>(null)

  const currentPath = currentPathOf(pathname)
  const isCurrent = (path: string) => path.replace(/\/+$/, '') === currentPath
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  // On a new page the underline starts under the link of the page before and slides across.
  // Both links are measured now, before the paint: the bar is fixed, so where they are on
  // screen does not depend on how far down the previous page had been scrolled.
  useLayoutEffect(() => {
    const before = previousPath.current
    previousPath.current = currentPath
    const nav = navRef.current
    const mark = nav?.querySelector<HTMLElement>('[data-indicator]')
    if (!nav || !mark || before === currentPath) return
    const still =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.motion === 'paused'
    const from = [...nav.querySelectorAll<HTMLElement>('[data-path]')]
      .find((link) => link.dataset.path?.replace(/\/+$/, '') === before)
      ?.getBoundingClientRect()
    const to = mark.getBoundingClientRect()
    if (still || !from || !to.width) return
    mark.animate(
      [
        { transform: `translateX(${from.left - to.left}px) scaleX(${from.width / to.width})` },
        { transform: 'none' },
      ],
      INDICATOR_SLIDE,
    )
  }, [currentPath])

  // Transparent over the hero, frosted glass once the page has moved. The gold line under the
  // bar fills as the page scrolls: CSS does that by itself where it can follow the scroll
  // position (chrome.css); elsewhere the same listener sets it.
  useEffect(() => {
    const cssFollowsScroll =
      typeof CSS !== 'undefined' && CSS.supports('animation-timeline: scroll()')
    let frame = 0
    const update = () => {
      frame = 0
      setScrolled(window.scrollY > 50)
      const line = progressRef.current
      if (cssFollowsScroll || !line) return
      const distance = document.documentElement.scrollHeight - window.innerHeight
      const done = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0
      line.style.transform = `scaleX(${done})`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  // While the phone menu is open: Escape closes it, Tab stays inside it, the page does not
  // scroll behind it, and focus returns to the menu button afterwards.
  useEffect(() => {
    if (!menuOpen) return
    const openButton = openButtonRef.current
    const focusFrame = requestAnimationFrame(() => {
      drawerRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
    })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu()
        return
      }
      if (event.key !== 'Tab') return
      const items = drawerRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE)
      if (!items?.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      cancelAnimationFrame(focusFrame)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
      openButton?.focus()
    }
  }, [menuOpen, closeMenu])

  // Leaving phone width with the menu open would strand it over the desktop layout.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 48rem)')
    const onChange = () => {
      if (wide.matches) setMenuOpen(false)
    }
    wide.addEventListener('change', onChange)
    return () => wide.removeEventListener('change', onChange)
  }, [])

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
      >
        Skip to content
      </a>

      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 border-b border-transparent px-6 transition-[background-color,border-color,box-shadow] duration-300',
          scrolled && 'glass',
        )}
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between py-3 md:py-4">
          <Brand />

          <nav
            ref={navRef}
            aria-label="Main"
            className="hidden items-center gap-5 md:flex lg:gap-8"
          >
            {NAV.map((link) => {
              const current = isCurrent(link.path)
              return (
                <SmartLink
                  key={link.path}
                  href={url(link.path)}
                  data-path={link.path}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    'nav-link relative inline-flex min-h-11 items-center text-sm font-medium whitespace-nowrap no-underline transition-colors duration-200',
                    current ? 'font-semibold text-ink' : 'text-muted hover:text-ink',
                  )}
                >
                  {link.label}
                  {current && (
                    <span
                      data-indicator=""
                      className="absolute inset-x-0 bottom-2 h-px origin-left bg-current"
                    />
                  )}
                </SmartLink>
              )
            })}
            <SmartLink
              href={url(CONTACT_PATH)}
              aria-current={isCurrent(CONTACT_PATH) ? 'page' : undefined}
              className="nav-pill inline-flex min-h-9 items-center rounded-full border border-primary bg-primary px-4 font-display text-sm font-bold text-on-primary no-underline hover:border-primary-hover hover:bg-primary-hover"
            >
              Contact
            </SmartLink>
            <ThemeButton />
          </nav>

          <div className="flex items-center gap-1 md:hidden">
            <ThemeButton />
            <button
              ref={openButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="menu-button -mr-3 flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full text-ink transition-colors duration-200 hover:bg-sunken active:bg-sunken"
            >
              <MenuIcon />
            </button>
          </div>
        </div>

        {/* Under the bar: the scroll progress line, and a beam that crosses on a new page. */}
        <div className="bar-line" aria-hidden="true">
          <span ref={progressRef} className="bar-progress" />
          {pageChanges > 0 && <span key={pageChanges} className="bar-beam" />}
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <m.div
              key="backdrop"
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
              initial={BACKDROP_HIDDEN}
              animate={BACKDROP_SHOWN}
              exit={BACKDROP_HIDDEN}
              transition={BACKDROP_TRANSITION}
              onClick={closeMenu}
            />

            <m.div
              key="drawer"
              ref={drawerRef}
              id="site-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="site-drawer fixed inset-y-0 right-0 z-50 isolate flex w-[300px] max-w-[85vw] flex-col overflow-hidden border-l border-line bg-surface shadow-2xl md:hidden"
              initial={DRAWER_HIDDEN}
              animate={DRAWER_SHOWN}
              exit={DRAWER_HIDDEN}
              transition={DRAWER_TRANSITION}
            >
              <OrbitSketch className="drawer-orbits" />
              <div className="flex items-center justify-between border-b border-line px-6 py-3">
                <Brand onClick={closeMenu} />
                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label="Close menu"
                  className="-mr-3 flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full text-ink transition-colors duration-200 hover:bg-sunken active:bg-sunken"
                >
                  <MenuIcon closing />
                </button>
              </div>

              <nav aria-label="Menu" className="flex-1 overflow-y-auto px-4 py-5">
                <ul className="flex flex-col gap-1">
                  {MENU_LINKS.map((link, index) => {
                    const current = isCurrent(link.path)
                    return (
                      <m.li
                        key={link.path}
                        initial={LINK_HIDDEN}
                        animate={LINK_SHOWN}
                        exit={LINK_GONE}
                        transition={LINK_TRANSITIONS[index]}
                      >
                        <SmartLink
                          href={url(link.path)}
                          onClick={closeMenu}
                          aria-current={current ? 'page' : undefined}
                          className={cn(
                            'drawer-link group flex min-h-12 items-center gap-3 rounded-lg px-4 font-display text-lg font-bold no-underline transition-colors duration-200',
                            current ? 'bg-sunken text-ink' : 'text-ink hover:bg-sunken',
                          )}
                        >
                          {/* A figure number, as in a lab notebook. */}
                          <span className="chrome-label drawer-link-number" aria-hidden="true">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="flex-1">{link.label}</span>
                          <ArrowRight
                            size={18}
                            aria-hidden="true"
                            className="drawer-link-arrow text-muted"
                          />
                        </SmartLink>
                      </m.li>
                    )
                  })}
                </ul>
              </nav>

              <div className="relative flex flex-col gap-1 border-t border-line px-6 py-4 text-sm">
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="inline-flex min-h-11 items-center text-muted no-underline transition-colors duration-200 hover:text-ink"
                >
                  {CONTACT.email}
                </a>
                <a
                  href={CONTACT.phones[0].href}
                  className="inline-flex min-h-11 items-center text-muted no-underline transition-colors duration-200 hover:text-ink"
                >
                  {CONTACT.phones[0].display}
                </a>
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
