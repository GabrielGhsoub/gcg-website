import { ButtonLink } from '../components/Blocks'
import { EquationBand } from '../components/EquationBand'
import { Hero } from '../components/Hero'
import { ContactCta, ServicesSection } from '../components/ServicesSection'
import { CONTACT_PATH, url } from '../site'

export function NotFound() {
  return (
    <>
      <Hero
        scene="lost"
        eyebrow="Page not found"
        title="This page is not here."
        lead="The address may have changed, or the page may never have existed. The home page is the quickest way back."
      >
        <ButtonLink href={url()} arrow>
          Go to the home page
        </ButtonLink>
        <ButtonLink href={url(CONTACT_PATH)} outline>
          Contact us
        </ButtonLink>
      </Hero>
      <EquationBand topic="lost" />
      <ServicesSection />
      <ContactCta />
    </>
  )
}
