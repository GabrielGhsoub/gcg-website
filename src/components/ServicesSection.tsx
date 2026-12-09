import { ArrowRight } from 'lucide-react'
import { services } from '../content/services'
import { CONTACT_PATH, mailto, url } from '../site'
import { ButtonLink, Cta } from './Blocks'
import { Reveal, stagger } from './Reveal'
import { Section } from './Section'
import { SmartLink } from './SmartLink'

/**
 * "What we do": the four services, one row each, every row a link to its page. On the home
 * page, and on the not-found page as the next best place to go.
 */
export function ServicesSection({ id }: { id?: string }) {
  return (
    <Section
      id={id}
      eyebrow="What we do"
      title="Four ways we work with students, schools and partners."
      decor="hexagon"
    >
      <ul className="service-list">
        {services.map((service, index) => (
          <Reveal as="li" key={service.path} delay={stagger(index)}>
            <SmartLink href={url(service.path)} className="service-row">
              <span className="service-row-icon">
                <service.icon size={22} aria-hidden="true" />
              </span>
              <h3 className="service-row-title">{service.title}</h3>
              <p className="service-row-text">{service.text}</p>
              <span className="service-row-more">
                Learn more
                <span className="service-row-arrow">
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </span>
            </SmartLink>
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}

/** The closing invitation of the home page, also the last word of the not-found page. */
export function ContactCta() {
  return (
    <Cta
      title="Tell us what you are working on."
      text="A student who needs support, a school that wants to teach science differently, or a research idea looking for a partner: we would like to hear about it."
    >
      <ButtonLink href={url(CONTACT_PATH)} arrow>
        Contact GCG
      </ButtonLink>
      <ButtonLink href={mailto()} outline>
        Write an email
      </ButtonLink>
    </Cta>
  )
}
