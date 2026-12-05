# GCG Website

Public website of Ghoussoub Consulting Group, served by GitHub Pages at
<https://gabrielghsoub.github.io/gcg-website/>.

## How it is built

The pages are React components in `src/pages`, but React only runs during the build: every page is
written out as a plain HTML file (`dist/<page>/index.html`) with its own title and description.
The browser receives that HTML, one stylesheet and one small script (`src/client.ts`: colour theme,
phone menu, scroll reveal).

| Where                   | What                                                               |
| ----------------------- | ------------------------------------------------------------------ |
| `src/site.ts`           | Contact details, social links, navigation                          |
| `src/routes.tsx`        | The list of pages with their titles and descriptions               |
| `src/pages/`            | One file per page: the text lives here                             |
| `src/components/`       | Header, footer, hero and the shared building blocks                |
| `src/styles/tokens.css` | Brand colours, the gradient, type scale and spacing                |
| `public/`               | Fonts, photos, logo, favicon, social card, `robots.txt`            |
| `scripts/site-pages.ts` | The Vite plugin that renders the pages to HTML                     |
| `e2e/smoke.spec.ts`     | Browser tests: every page, the menu, the theme, old addresses, 404 |

To add a page, write a component in `src/pages` and add it to `src/routes.tsx` (and to `NAV` in
`src/site.ts` if it belongs in the menu).

## Commands

```bash
npm install
npm run dev      # local site at http://localhost:5173/gcg-website/
npm run verify   # format check, lint, typecheck, build and browser tests
```

Every push to `main` runs the same checks, deploys, and then tests the live site.
