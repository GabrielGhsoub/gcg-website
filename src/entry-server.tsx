// Build-time entry (scripts/site-pages.ts): renders one address of the site to the HTML that
// goes inside #root, plus the tags for its <head>. Never sent to browsers.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import { headFor, movedPages } from './head'
import { ThemeProvider } from './hooks/useTheme'
import { notFoundRoute, routes } from './routes'
import { absoluteUrl, BASENAME, url } from './site'

export function pagePaths(): string[] {
  return routes.map((route) => route.path)
}

/** Status and <head> tags for a path such as '' or 'tutoring/'. Unknown paths are the 404 page. */
export function pageHead(pathname: string): { status: number; head: string } {
  const route = routes.find((candidate) => candidate.path === pathname)
  return { status: route ? 200 : 404, head: headFor(route ?? notFoundRoute, !route) }
}

export function renderPage(pathname: string): {
  status: number
  head: string
  body: string
  /** The address this HTML is for, as the browser will see it. */
  location: string
} {
  const location = url(pathname)
  const body = renderToString(
    <StrictMode>
      <StaticRouter basename={BASENAME} location={location}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </StaticRouter>
    </StrictMode>,
  )

  return { ...pageHead(pathname), body, location }
}

export function sitemap(): string {
  const entries = routes
    .map((route) => `  <url>\n    <loc>${absoluteUrl(route.path)}</loc>\n  </url>`)
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`
}

export { movedPages }
