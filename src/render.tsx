import { renderToStaticMarkup } from 'react-dom/server'
import { Layout } from './components/Layout'
import { headFor } from './head'
import { notFoundRoute, routes } from './routes'
import { absoluteUrl } from './site'

export function pagePaths(): string[] {
  return routes.map((route) => route.path)
}

export function renderPage(pathname: string): { status: number; head: string; body: string } {
  const route = routes.find((candidate) => candidate.path === pathname)
  const current = route ?? notFoundRoute
  const Page = current.page
  const body = renderToStaticMarkup(
    <Layout currentPath={current.path}>
      <Page />
    </Layout>,
  )

  return { status: route ? 200 : 404, head: headFor(current, !route), body }
}

export function sitemap(): string {
  const entries = routes
    .map((route) => `  <url>\n    <loc>${absoluteUrl(route.path)}</loc>\n  </url>`)
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`
}
