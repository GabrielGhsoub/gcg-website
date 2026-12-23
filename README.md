# GCG Website

Public website of Ghoussoub Consulting Group, served by GitHub Pages at
<https://gcginnovate.com/>.

## How it is built

The pages are React components in `src/pages`. The build writes every page out as its own HTML file
(`dist/<page>/index.html`) with its own title and description, so the page is complete before any
script runs. In the browser React then takes that HTML over (`src/main.tsx`): pages change without a
reload, and the menu, the theme button and the animations work.

Styling is Tailwind CSS with the brand colours as tokens. Motion is framer-motion, loaded after the
first paint, and there is one reveal used everywhere (`src/components/Reveal.tsx`).

| Where                   | What                                                               |
| ----------------------- | ------------------------------------------------------------------ |
| `src/site.ts`           | Contact details, social links, navigation                          |
| `src/routes.tsx`        | The list of pages with their titles and descriptions               |
| `src/pages/`            | One file per page: the text lives here                             |
| `src/components/`       | Top bar, footer, hero and the shared building blocks               |
| `src/styles/main.css`   | Brand colours, the gradient, fonts and the few hand-written styles |
| `src/App.tsx`           | The frame around every page: top bar, routes, footer               |
| `public/`               | Fonts, photos, logo, favicon, social card, `robots.txt`            |
| `scripts/site-pages.ts` | The Vite plugin that writes the pages to HTML                      |
| `e2e/smoke.spec.ts`     | Browser tests: every page, the menu, the theme, old addresses, 404 |
| `server/`               | The contact form and visit counter services on GCG's server        |

To add a page, write a component in `src/pages` and add it to `src/routes.tsx` (and to `NAV` in
`src/site.ts` if it belongs in the menu).

## Commands

```bash
npm install
npm run dev      # local site at http://localhost:5173/
npm run verify   # format check, lint, typecheck, build and browser tests
```

Every push to `main` runs the same checks, deploys, and then tests the live site.
