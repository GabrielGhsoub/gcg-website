import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, type Connect, type Plugin, type ResolvedConfig } from 'vite'

/**
 * Turns the React pages in src/ into plain HTML files.
 *
 * - `vite build`: after the browser assets are built, every page is rendered once and written to
 *   dist/<path>/index.html (plus dist/404.html and dist/sitemap.xml).
 * - `vite dev`: pages are rendered on request, so edits show up on reload.
 *
 * React only runs here, at build time. The browser receives HTML, one stylesheet and src/client.ts.
 */

interface RenderedPage {
  status: number
  head: string
  body: string
}

interface RenderModule {
  pagePaths(): string[]
  renderPage(pathname: string): RenderedPage
  sitemap(): string
}

const RENDER_ENTRY = 'src/render.tsx'
const HEAD_SLOT = '<!--site:head-->'
const BODY_SLOT = '<!--site:body-->'

function fill(template: string, page: RenderedPage): string {
  const build = process.env.GITHUB_SHA ?? 'local'
  const head = `${page.head}\n    <meta name="build" content="${build}" />`
  return template.replace(HEAD_SLOT, head).replace(BODY_SLOT, page.body)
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
          const page = site.renderPage(rel)
          const template = readFileSync(path.resolve(config.root, 'index.html'), 'utf8')
          const html = await server.transformIndexHtml(req.url ?? '/', fill(template, page))
          res.statusCode = page.status
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(html)
        } catch (error) {
          server.ssrFixStacktrace(error as Error)
          next(error)
        }
      })

      server.watcher.on('change', (file) => {
        if (file.includes(`${path.sep}src${path.sep}`) && !file.endsWith('.css')) {
          server.ws.send({ type: 'full-reload' })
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

      const entry = pathToFileURL(path.join(renderDir, 'render.js')).href
      const site = (await import(`${entry}?t=${Date.now()}`)) as RenderModule
      const template = readFileSync(path.join(outDir, 'index.html'), 'utf8')

      for (const pagePath of site.pagePaths()) {
        const page = site.renderPage(pagePath)
        if (page.status !== 200) throw new Error(`Page "${pagePath}" did not render`)
        const dir = path.join(outDir, pagePath)
        mkdirSync(dir, { recursive: true })
        writeFileSync(path.join(dir, 'index.html'), fill(template, page))
      }

      writeFileSync(path.join(outDir, '404.html'), fill(template, site.renderPage('404')))
      writeFileSync(path.join(outDir, 'sitemap.xml'), site.sitemap())
      rmSync(renderDir, { recursive: true, force: true })

      config.logger.info(
        `site-pages: wrote ${site.pagePaths().length} pages, 404.html, sitemap.xml`,
      )
    },
  }
}
