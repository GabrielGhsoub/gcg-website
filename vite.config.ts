import { defineConfig } from 'vite'
import { sitePages } from './scripts/site-pages'

export default defineConfig({
  base: '/gcg-website/',
  appType: 'mpa',
  plugins: [sitePages()],
})
