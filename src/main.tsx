import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { ThemeProvider } from './hooks/useTheme'
import { BASENAME } from './site'

const container = document.getElementById('root')!

const app = (
  <StrictMode>
    <BrowserRouter basename={BASENAME}>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
)

// The build stamps #root with the address it rendered (scripts/site-pages.ts). Only that
// exact page can be taken over as it is; anything else (the 404 page, which is served for
// every unknown address, or the dev server) is rendered fresh.
if (container.dataset.prerendered === window.location.pathname) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
