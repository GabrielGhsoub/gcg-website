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

/** What a page is made of: the date any of it last changed goes into the sitemap. */
export function pageSources(): Record<string, { file: string; wording: string[] }> {
  return Object.fromEntries(
    routes.map((route) => [
      route.path,
      { file: route.source, wording: [route.title, route.description] },
    ]),
  )
}

/** `changed` gives the date (2026-12-23) each page last changed, by path. */
export function sitemap(changed: Record<string, string> = {}): string {
  const entries = routes
    .map((route) => {
      const lastmod = changed[route.path]
      return [
        '  <url>',
        `    <loc>${absoluteUrl(route.path)}</loc>`,
        ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
        '  </url>',
      ].join('\n')
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`
}

export { movedPages }
