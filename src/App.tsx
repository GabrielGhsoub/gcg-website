import { useEffect } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { LazyMotion, MotionConfig } from 'framer-motion'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { usePageChanges } from './hooks/usePageChanges'
import { notFoundRoute, routes } from './routes'
import { countPage } from './visits'

// The animation engine arrives after the first paint, in its own file.
const loadFeatures = () => import('./motionFeatures').then((module) => module.domAnimation)

function titleFor(pathname: string): string {
  const path = pathname.replace(/^\/+|\/+$/g, '')
  const route = routes.find((candidate) => candidate.path.replace(/\/+$/, '') === path)
  return (route ?? notFoundRoute).title
}

export default function App() {
  const location = useLocation()
  const navigationType = useNavigationType()
  // 0 on the page that came as HTML: it is already painted and must not animate in again.
  const pageChanges = usePageChanges()
  const arrived = pageChanges > 0

  // Tests and tools wait for this before they click: the page is alive.
  useEffect(() => {
    document.documentElement.dataset.app = 'ready'
  }, [])

  // The hidden science surprises arrive once the page is alive and the browser is idle.
  useEffect(() => {
    let stop = () => {}
    let cancelled = false
    const load = () => {
      void import('./eggs').then((module) => {
        if (!cancelled) stop = module.startEggs()
      })
    }
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(load, { timeout: 3000 })
      : window.setTimeout(load, 1500)
    return () => {
      cancelled = true
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      stop()
    }
  }, [])

  useEffect(() => {
    document.title = titleFor(location.pathname)
    countPage(location.pathname)
  }, [location.pathname])

  // A click on a link starts the new page at the top (or at its #section); the back button
  // returns to where the visitor was.
  useEffect(() => {
    if (location.hash) {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()
    } else if (navigationType !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [location.pathname, location.hash, navigationType])

  // On a new page the keyboard starts at the page content, not at the link that was clicked
  // (which may be far down in the footer, or gone with the previous page).
  useEffect(() => {
    if (pageChanges === 0 || location.hash) return
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }, [pageChanges, location.hash])

  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <Navbar />
        <main id="main-content" tabIndex={-1}>
          {/* A new page rises in (chrome.css); after the back button it only fades, because
              the scroll position it returns to must not move. */}
          <div
            key={pageChanges}
            className={arrived ? 'page-enter' : undefined}
            data-nav={arrived && navigationType === 'POP' ? 'back' : undefined}
          >
            <Routes>
              {routes.map((route) => (
                <Route key={route.path} path={`/${route.path}`} element={<route.page />} />
              ))}
              <Route path="*" element={<notFoundRoute.page />} />
            </Routes>
          </div>
        </main>
        <Footer />
        {/* Screen readers hear the title of the page that just opened. */}
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {arrived ? titleFor(location.pathname) : ''}
        </p>
      </MotionConfig>
    </LazyMotion>
  )
}
