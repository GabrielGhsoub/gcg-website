import { legacyRedirects, type Route } from './routes'
import { absoluteUrl, BASE, CONTACT, SITE, SOCIALS } from './site'

function escape(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const organization = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: SITE.name,
  alternateName: SITE.shortName,
  slogan: SITE.tagline,
  description: SITE.description,
  url: absoluteUrl(),
  logo: absoluteUrl('icon-512.png'),
  email: CONTACT.email,
  telephone: CONTACT.phones[0].display,
  address: {
    '@type': 'PostalAddress',
    streetAddress: CONTACT.address[0],
    addressLocality: 'Beirut',
    addressCountry: 'LB',
  },
  sameAs: SOCIALS.map((social) => social.href),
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
      // Forward the addresses of the previous site before anything is shown.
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
    )
  }

  if (route.path === '') {
    tags.push(`<script type="application/ld+json">${JSON.stringify(organization)}</script>`)
  }

  return tags.join('\n    ')
}
