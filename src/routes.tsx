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
  /** Browser tab and search result title. */
  title: string
  /** Search result and link preview text, about 150 characters. */
  description: string
  page: () => ReactElement
}

export const routes: Route[] = [
  {
    path: '',
    title: 'GCG | Ghoussoub Consulting Group, science education and research',
    description: SITE.description,
    page: Home,
  },
  {
    path: 'tutoring/',
    title: 'Science tutoring: physics, maths, chemistry, biology | GCG',
    description:
      'Tutoring in physics, mathematics, chemistry and biology from school to university level: French and Lebanese Baccalaureate, IB, AP, A Level and PASS. Online or in person.',
    page: Tutoring,
  },
  {
    path: 'vr-in-schools/',
    title: 'VR in schools: virtual reality for science lessons | GCG',
    description:
      'GCG brings virtual reality into science teaching: headsets set up, teachers trained, lesson plans matched to your curriculum, and ongoing support.',
    page: VrInSchools,
  },
  {
    path: 'excellency-program/',
    title: 'Excellency Program: two weeks of university-level science | GCG',
    description:
      'An intensive two-week programme in physics, mathematics, chemistry and biology for top final-year students heading towards engineering, medicine or the sciences.',
    page: Excellency,
  },
  {
    path: 'research/',
    title: 'Research and development | GCG',
    description:
      'GCG’s research and development team turns ideas into tested solutions with universities and industry partners, starting with renewable energy management.',
    page: Research,
  },
  {
    path: 'contact/',
    title: 'Contact GCG | Ghoussoub Consulting Group',
    description:
      'Contact Ghoussoub Consulting Group in Downtown Beirut by email or phone about tutoring, VR in schools, the Excellency Program or a research project.',
    page: Contact,
  },
  {
    path: 'privacy/',
    title: 'Privacy policy | GCG',
    description: 'How Ghoussoub Consulting Group collects, uses and protects personal information.',
    page: Privacy,
  },
  {
    path: 'terms/',
    title: 'Terms of use | GCG',
    description: 'The terms that apply when you use the Ghoussoub Consulting Group website.',
    page: Terms,
  },
]

export const notFoundRoute: Route = {
  path: '404',
  title: 'Page not found | GCG',
  description:
    'This page does not exist. Find tutoring, VR in schools and more from the home page.',
  page: NotFound,
}

/** Addresses of the previous site, sent on to their new home by the 404 page. */
export const legacyRedirects: Record<string, string> = {
  'services/tutoring': 'tutoring/',
  'services/research': 'research/',
  careers: 'contact/',
  invest: 'contact/',
  accessibility: 'privacy/',
}
