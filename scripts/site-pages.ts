import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, type Connect, type Plugin, type ResolvedConfig } from 'vite'

/**
 * Writes every page of the site to its own HTML file.
 *
 * - `vite build`: after the browser assets are built, every page is rendered once and written to
 *   dist/<path>/index.html (plus dist/404.html and dist/sitemap.xml). The browser shows that
 *   HTML at once, then React takes it over (src/main.tsx) so the page can move. Each address
 *   of the previous site gets a small page that sends its visitors on.
 * - `vite dev`: the page shell is served with the right <head>, and React renders the page in
 *   the browser, so edits show up at once.
 */

interface PageHead {
  status: number
  head: string
}

interface RenderedPage extends PageHead {
  body: string
  location: string
}

/** Each page's file, and the title and description it takes from the list of routes. */
type PageSources = Record<string, { file: string; wording: string[] }>

interface RenderModule {
  pagePaths(): string[]
  pageHead(pathname: string): PageHead
  renderPage(pathname: string): RenderedPage
  pageSources(): PageSources
  sitemap(changed: Record<string, string>): string
  movedPages(): { path: string; html: string }[]
}

const RENDER_ENTRY = 'src/entry-server.tsx'
const ROUTES = 'src/routes.tsx'
const HEAD_SLOT = '<!--site:head-->'
const BODY_SLOT = '<!--site:body-->'
const ROOT = '<div id="root">'

function fillHead(template: string, page: PageHead): string {
  const build = process.env.GITHUB_SHA ?? 'local'
  const head = `${page.head}\n    <meta name="build" content="${build}" />`
  return template.replace(HEAD_SLOT, head)
}

/** Puts a rendered page into the shell and stamps #root with the address it was rendered for. */
function fill(template: string, page: RenderedPage): string {
  if (!template.includes(ROOT) || !template.includes(BODY_SLOT)) {
    throw new Error('index.html must contain <div id="root"><!--site:body--></div>')
  }
  return fillHead(template, page)
    .replace(ROOT, `<div id="root" data-prerendered="${page.location}">`)
    .replace(BODY_SLOT, page.body)
}

/**
 * The day each page last changed, read from the git history of its file and of its title and
 * description, which search results show and which live in the list of routes. Without a history
 * (a copy of the folder, or a checkout of the last commit only) the page gets no date, which
 * search engines prefer to a wrong one.
 */
function lastChanged(root: string, sources: PageSources): Record<string, string> {
  const dates: Record<string, string> = {}
  try {
    const git = (...args: string[]) =>
      execFileSync('git', args, {
        cwd: root,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      })
    if (git('rev-parse', '--is-shallow-repository').trim() !== 'false') return dates
    const day = (...args: string[]) => git('log', '-1', '--format=%cs', ...args).trim()
    for (const [pagePath, { file, wording }] of Object.entries(sources)) {
      const date = [day('--', file), ...wording.map((text) => day(`-S${text}`, '--', ROUTES))]
        .filter((found) => /^\d{4}-\d{2}-\d{2}$/.test(found))
        .sort()
        .at(-1)
      if (date) dates[pagePath] = date
    }
  } catch {
    return {}
  }
  return dates
}

export function sitePages(): Plugin {
  let config: ResolvedConfig

  const redirectBare: Connect.NextHandleFunction = (req, res, next) => {
    if (req.url === config.base.slice(0, -1)) {
      res.statusCode = 308
      res.setHeader('Location', config.base)
      res.end()
      return
    }
    next()
  }

  return {
    name: 'site-pages',

    configResolved(resolved) {
      config = resolved
    },

    configureServer(server) {
      server.middlewares.use(redirectBare)

      server.middlewares.use(async (req, res, next) => {
        const [pathname] = (req.url ?? '/').split('?')
        if (req.method !== 'GET' || !pathname.startsWith(config.base)) return next()

        const rel = pathname.slice(config.base.length)
        const isAsset = /\.[a-z0-9]+$/i.test(rel) || /^(@|src\/|node_modules\/)/.test(rel)
        if (isAsset) return next()

        try {
          const site = (await server.ssrLoadModule(`/${RENDER_ENTRY}`)) as RenderModule
          if (rel && !rel.endsWith('/') && site.pagePaths().includes(`${rel}/`)) {
            res.statusCode = 301
            res.setHeader('Location', `${pathname}/`)
            res.end()
            return
          }
          const page = site.pageHead(rel)
          const template = readFileSync(path.resolve(config.root, 'index.html'), 'utf8')
          const html = await server.transformIndexHtml(req.url ?? '/', fillHead(template, page))
          res.statusCode = page.status
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(html)
        } catch (error) {
          server.ssrFixStacktrace(error as Error)
          next(error)
        }
      })
    },

    configurePreviewServer(server) {
      server.middlewares.use(redirectBare)

      // Answer page addresses the way GitHub Pages does: a folder without its closing slash is
      // redirected, and an address that matches no page gets 404.html with a 404 status.
      server.middlewares.use((req, res, next) => {
        const [pathname] = (req.url ?? '/').split('?')
        const isPageAddress = pathname.startsWith(config.base) && !/\.[a-z0-9]+$/i.test(pathname)
        if (req.method !== 'GET' || !isPageAddress) return next()

        const outDir = path.resolve(config.root, config.build.outDir)
        const rel = decodeURIComponent(pathname.slice(config.base.length))
        if (existsSync(path.join(outDir, rel, 'index.html'))) {
          if (rel === '' || rel.endsWith('/')) return next()
          res.statusCode = 301
          res.setHeader('Location', `${pathname}/`)
          res.end()
          return
        }

        const notFoundFile = path.join(outDir, '404.html')
        if (!existsSync(notFoundFile)) return next()
        res.statusCode = 404
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(readFileSync(notFoundFile))
      })
    },

    async closeBundle() {
      if (config.command !== 'build' || config.build.ssr) return

      const outDir = path.resolve(config.root, config.build.outDir)
      const renderDir = path.resolve(config.root, 'node_modules/.site-pages')

      await build({
        configFile: false,
        root: config.root,
        base: config.base,
        logLevel: 'warn',
        publicDir: false,
        build: { ssr: RENDER_ENTRY, outDir: renderDir, emptyOutDir: true },
      })

      const entry = pathToFileURL(path.join(renderDir, 'entry-server.js')).href
      const site = (await import(`${entry}?t=${Date.now()}`)) as RenderModule
      const template = readFileSync(path.join(outDir, 'index.html'), 'utf8')

      for (const pagePath of site.pagePaths()) {
        const page = site.renderPage(pagePath)
        if (page.status !== 200) throw new Error(`Page "${pagePath}" did not render`)
        const dir = path.join(outDir, pagePath)
        mkdirSync(dir, { recursive: true })
        writeFileSync(path.join(dir, 'index.html'), fill(template, page))
      }

      const moved = site.movedPages()
      for (const page of moved) {
        const dir = path.join(outDir, page.path)
        mkdirSync(dir, { recursive: true })
        writeFileSync(path.join(dir, 'index.html'), page.html)
      }

      const changed = lastChanged(config.root, site.pageSources())
      writeFileSync(path.join(outDir, '404.html'), fill(template, site.renderPage('404')))
      writeFileSync(path.join(outDir, 'sitemap.xml'), site.sitemap(changed))
      rmSync(renderDir, { recursive: true, force: true })

      config.logger.info(
        `site-pages: wrote ${site.pagePaths().length} pages, ${moved.length} moved addresses, 404.html, sitemap.xml (${Object.keys(changed).length} dated)`,
      )
    },
  }
}
