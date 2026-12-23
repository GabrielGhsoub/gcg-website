import type { ReactElement } from 'react'
import { Contact } from './pages/Contact'
import { Excellency } from './pages/Excellency'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Privacy } from './pages/Privacy'
import { Research } from './pages/Research'
import { Terms } from './pages/Terms'
import { Tutoring } from './pages/Tutoring'
import { VrInSchools } from './pages/VrInSchools'
import { SITE } from './site'

export interface Route {
  /** Path inside the site, '' for the home page, otherwise ending in '/'. */
  path: string
  /** Browser tab and search result title: 60 characters at most, or search engines cut it. */
  title: string
  /** Search result and link preview text: 155 characters at most. */
  description: string
  /** The page's short name, as in the menu. Search engines show it in the page's breadcrumb. */
  name: string
  /** What the page offers, told to search engines as a service. Only the service pages. */
  service?: string
  /** The file whose last change dates the page in the sitemap. */
  source: string
  page: () => ReactElement
}

export const routes: Route[] = [
  {
    path: '',
    title: 'Ghoussoub Consulting Group (GCG) | Science education, Beirut',
    description: SITE.description,
    name: 'Home',
    source: 'src/pages/Home.tsx',
    page: Home,
  },
  {
    path: 'tutoring/',
    title: 'Science tutoring: physics, maths, chemistry | GCG, Beirut',
    description:
      'Physics, maths, chemistry and biology tutoring from Beirut, online or in person: French and Lebanese Baccalaureate, IB, AP, A Level and PASS.',
    name: 'Tutoring',
    service: 'Science tutoring',
    source: 'src/pages/Tutoring.tsx',
    page: Tutoring,
  },
  {
    path: 'vr-in-schools/',
    title: 'VR in schools: virtual reality science lessons | GCG, Beirut',
    description:
      'GCG brings virtual reality into science teaching: headsets set up, teachers trained, lesson plans matched to your curriculum, and ongoing support.',
    name: 'VR in schools',
    service: 'Virtual reality in schools',
    source: 'src/pages/VrInSchools.tsx',
    page: VrInSchools,
  },
  {
    path: 'excellency-program/',
    title: 'Excellency Program: university-level science | GCG, Beirut',
    description:
      'An intensive two-week programme in physics, maths, chemistry and biology for top final-year students heading towards engineering, medicine or the sciences.',
    name: 'Excellency Program',
    service: 'Excellency Program',
    source: 'src/pages/Excellency.tsx',
    page: Excellency,
  },
  {
    path: 'research/',
    title: 'Research and development | GCG, Beirut, Lebanon',
    description:
      'GCG’s research and development team turns ideas into tested solutions with universities and industry partners, starting with renewable energy management.',
    name: 'Research',
    service: 'Research and development',
    source: 'src/pages/Research.tsx',
    page: Research,
  },
  {
    path: 'contact/',
    title: 'Contact GCG | Ghoussoub Consulting Group, Beirut',
    description:
      'Contact Ghoussoub Consulting Group in Downtown Beirut by email or phone about tutoring, VR in schools, the Excellency Program or a research project.',
    name: 'Contact',
    source: 'src/pages/Contact.tsx',
    page: Contact,
  },
  {
    path: 'privacy/',
    title: 'Privacy policy | GCG',
    description: 'How Ghoussoub Consulting Group collects, uses and protects personal information.',
    name: 'Privacy policy',
    source: 'src/pages/Privacy.tsx',
    page: Privacy,
  },
  {
    path: 'terms/',
    title: 'Terms of use | GCG',
    description: 'The terms that apply when you use the Ghoussoub Consulting Group website.',
    name: 'Terms of use',
    source: 'src/pages/Terms.tsx',
    page: Terms,
  },
]

export const notFoundRoute: Route = {
  path: '404',
  title: 'Page not found | GCG',
  description:
    'This page does not exist. Find tutoring, VR in schools and more from the home page.',
  name: 'Page not found',
  source: 'src/pages/NotFound.tsx',
  page: NotFound,
}

/**
 * Addresses of the previous site and their new home. The build writes a small page at each old
 * address that sends visitors and search engines on (scripts/site-pages.ts).
 */
export const legacyRedirects: Record<string, string> = {
  'services/tutoring': 'tutoring/',
  'services/research': 'research/',
  careers: 'contact/',
  invest: 'contact/',
  accessibility: 'privacy/',
}
