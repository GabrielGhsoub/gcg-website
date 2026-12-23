/** Facts about GCG and the site, kept in one place. */

export const BASE = import.meta.env.BASE_URL
/** The base without its closing slash, as react-router wants it. */
export const BASENAME = BASE.replace(/\/$/, '')
export const ORIGIN = 'https://gcginnovate.com'

/** Address of a page or public file inside the site, e.g. url('tutoring/'). */
export function url(path = ''): string {
  return `${BASE}${path}`
}

export function absoluteUrl(path = ''): string {
  return `${ORIGIN}${url(path)}`
}

export const SITE = {
  name: 'Ghoussoub Consulting Group',
  shortName: 'GCG',
  tagline: 'Building the future of science',
  description:
    'GCG is a science education and research firm from Beirut, Lebanon: tutoring, virtual reality in schools, the Excellency Program and applied research.',
} as const

export const CONTACT = {
  email: 'contact@gcginnovate.com',
  phones: [
    { country: 'Lebanon', display: '+961 71 223 388', href: 'tel:+96171223388' },
    { country: 'France', display: '+33 6 48 70 89 50', href: 'tel:+33648708950' },
  ],
  address: ['Nejmeh Square', 'Downtown Beirut, Lebanon'],
  hours: 'Monday to Friday, 9:00 to 18:00 (Beirut time)',
  /** The same hours for search engines (src/head.ts). Keep the two in step. */
  openingHours: {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '09:00',
    closes: '18:00',
  },
} as const

export const SOCIALS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/gcginnovate' },
  { label: 'Instagram', href: 'https://www.instagram.com/gcginnovate' },
  { label: 'Facebook', href: 'https://www.facebook.com/GCGinnovate' },
] as const

export const NAV = [
  { label: 'Tutoring', path: 'tutoring/' },
  { label: 'VR in schools', path: 'vr-in-schools/' },
  { label: 'Excellency Program', path: 'excellency-program/' },
  { label: 'Research', path: 'research/' },
] as const

export const CONTACT_PATH = 'contact/'

/** Where the contact form posts: a small service on GCG's own mail server (server/contact-form). */
export const CONTACT_FORM = 'https://mail.gcginnovate.com/website-contact'

/** Where page views are counted: another small service on the same server (server/visits). */
export const VISIT_COUNTER = 'https://mail.gcginnovate.com/website-visit'

/** What a message can be about. The mail service knows the same values (server/contact-form). */
export const CONTACT_TOPICS = [
  { value: 'tutoring', label: 'Tutoring' },
  { value: 'vr', label: 'VR in schools' },
  { value: 'excellency', label: 'Excellency Program' },
  { value: 'research', label: 'Research' },
  { value: 'other', label: 'Something else' },
] as const

export type ContactTopic = (typeof CONTACT_TOPICS)[number]['value']

/** The form on the contact page, with one of its topics already chosen when one is given. */
export function contactForm(topic?: ContactTopic): string {
  return url(`${CONTACT_PATH}${topic ? `?topic=${topic}` : ''}#message`)
}

/** A mailto link with the subject filled in. */
export function mailto(subject?: string): string {
  const query = subject ? `?subject=${encodeURIComponent(subject)}` : ''
  return `mailto:${CONTACT.email}${query}`
}
