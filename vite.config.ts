import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { sitePages } from './scripts/site-pages'

// https://vite.dev/config/
export default defineConfig({
  // The site is served from the root of https://gcginnovate.com/
  base: '/',
  // Every page is its own HTML file, written by the sitePages plugin.
  appType: 'mpa',
  plugins: [react(), tailwindcss(), sitePages()],
})
