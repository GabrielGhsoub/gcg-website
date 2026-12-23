import { legacyRedirects, type Route } from './routes'
import { absoluteUrl, BASE, CONTACT, SITE, SOCIALS, url } from './site'

function escape(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const ORGANIZATION = absoluteUrl('#organization')
const WEBSITE = absoluteUrl('#website')

// Who GCG is, for search engines. Every fact comes from src/site.ts, as shown on the pages.
const organization = {
  '@type': 'EducationalOrganization',
  '@id': ORGANIZATION,
  name: SITE.name,
  alternateName: SITE.shortName,
  slogan: SITE.tagline,
  description: SITE.description,
  url: absoluteUrl(),
  logo: absoluteUrl('icon-512.png'),
  image: absoluteUrl('og.jpg'),
  email: CONTACT.email,
  telephone: CONTACT.phones[0].display,
  address: {
    '@type': 'PostalAddress',
    streetAddress: CONTACT.address[0],
    addressLocality: 'Beirut',
    addressCountry: 'LB',
  },
  contactPoint: CONTACT.phones.map((phone, index) => ({
    '@type': 'ContactPoint',
    contactType: 'customer service',
    telephone: phone.display,
    email: CONTACT.email,
    // The hours are Beirut time, so they go with the Lebanese number only.
    ...(index === 0 && {
      hoursAvailable: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: CONTACT.openingHours.days,
        opens: CONTACT.openingHours.opens,
        closes: CONTACT.openingHours.closes,
      },
    }),
  })),
  sameAs: SOCIALS.map((social) => social.href),
}

const website = {
  '@type': 'WebSite',
  '@id': WEBSITE,
  url: absoluteUrl(),
  name: SITE.name,
  alternateName: SITE.shortName,
  inLanguage: 'en',
  publisher: { '@id': ORGANIZATION },
}

/** What a page is, where it sits in the site and, for a service page, what it offers. */
function structuredData(route: Route): string {
  const address = absoluteUrl(route.path)
  const isHome = route.path === ''
  const page = {
    '@type': route.path === 'contact/' ? 'ContactPage' : 'WebPage',
    '@id': address,
    url: address,
    name: route.title,
    description: route.description,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE },
    about: { '@id': ORGANIZATION },
    ...(!isHome && { breadcrumb: { '@id': `${address}#breadcrumb` } }),
  }
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': `${address}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl() },
      { '@type': 'ListItem', position: 2, name: route.name, item: address },
    ],
  }
  const service = {
    '@type': 'Service',
    '@id': `${address}#service`,
    name: route.service,
    serviceType: route.service,
    description: route.description,
    url: address,
    provider: { '@id': ORGANIZATION },
  }
  const graph = [organization, website, page, !isHome && breadcrumb, route.service && service]
  const data = { '@context': 'https://schema.org', '@graph': graph.filter(Boolean) }
  // "<" is written as an escape so no text can ever close the script tag.
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

/** The tags that differ per page: title, description, canonical address, link previews. */
export function headFor(route: Route, isNotFound = false): string {
  const title = escape(route.title)
  const description = escape(route.description)
  const image = absoluteUrl('og.jpg')
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta property="og:site_name" content="${escape(SITE.name)}" />`,
    `<meta property="og:locale" content="en_GB" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ]

  if (isNotFound) {
    tags.push(
      `<meta name="robots" content="noindex" />`,
      // Forward the addresses of the previous site before anything is shown. The built site
      // has a page at each of them (movedPages); this is for the ones that arrive here anyway.
      `<script>
      ;(function () {
        var moved = ${JSON.stringify(legacyRedirects)}
        var base = ${JSON.stringify(BASE)}
        var path = location.pathname.slice(base.length).replace(/\\/+$/, '')
        if (moved[path]) location.replace(base + moved[path])
      })()
    </script>`,
    )
  } else {
    const canonical = absoluteUrl(route.path)
    tags.push(
      `<link rel="canonical" href="${canonical}" />`,
      `<meta property="og:url" content="${canonical}" />`,
      `<script type="application/ld+json">${structuredData(route)}</script>`,
    )
  }

  return tags.join('\n    ')
}

/**
 * A page for each address of the previous site. It names the new address as the real one
 * (canonical) and goes there at once, which search engines read as "moved".
 */
export function movedPages(): { path: string; html: string }[] {
  return Object.entries(legacyRedirects).map(([from, to]) => {
    const target = url(to)
    const canonical = absoluteUrl(to)
    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <title>This page has moved | ${escape(SITE.shortName)}</title>
    <link rel="canonical" href="${canonical}" />
    <meta http-equiv="refresh" content="0; url=${target}" />
    <script>
      location.replace(${JSON.stringify(target)})
    </script>
  </head>
  <body>
    <p>This page has moved to <a href="${target}">${canonical}</a>.</p>
  </body>
</html>
`
    return { path: `${from}/`, html }
  })
}
