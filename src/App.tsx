import { useEffect } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { LazyMotion, MotionConfig } from 'framer-motion'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { notFoundRoute, routes } from './routes'

// The animation engine arrives after the first paint, in its own file.
const loadFeatures = () => import('./motionFeatures').then((module) => module.domMax)

function titleFor(pathname: string): string {
  const path = pathname.replace(/^\/+|\/+$/g, '')
  const route = routes.find((candidate) => candidate.path.replace(/\/+$/, '') === path)
  return (route ?? notFoundRoute).title
}

export default function App() {
  const location = useLocation()
  const navigationType = useNavigationType()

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

  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <Navbar />
        <main id="main-content">
          <Routes>
            {routes.map((route) => (
              <Route key={route.path} path={`/${route.path}`} element={<route.page />} />
            ))}
            <Route path="*" element={<notFoundRoute.page />} />
          </Routes>
        </main>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  )
}
