import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { ButtonLink, CARD, TextLink } from '../components/Blocks'
import { ContactForm } from '../components/ContactForm'
import { EquationBand } from '../components/EquationBand'
import { Hero } from '../components/Hero'
import { Reveal, stagger } from '../components/Reveal'
import { Section } from '../components/Section'
import { CONTACT, mailto, SOCIALS } from '../site'

const topics = [
  { label: 'Book a free tutoring consultation', subject: 'Tutoring: free consultation' },
  { label: 'Ask for a VR demo session', subject: 'VR in schools: demo session' },
  { label: 'Ask about the Excellency Program', subject: 'Excellency Program enquiry' },
  { label: 'Discuss a research project', subject: 'Research and development project' },
]

const LABEL = 'font-display text-sm font-bold tracking-[0.1em] text-muted uppercase sm:text-xs'
const VALUE = 'mt-1 block text-lg leading-snug text-ink'

export function Contact() {
  const details = [
    { icon: Mail, label: 'Email', value: <a href={mailto()}>{CONTACT.email}</a> },
    ...CONTACT.phones.map((phone) => ({
      icon: Phone,
      label: phone.country,
      value: <a href={phone.href}>{phone.display}</a>,
    })),
    {
      icon: MapPin,
      label: 'Office',
      value: (
        <>
          {CONTACT.address[0]}
          <br />
          {CONTACT.address[1]}
        </>
      ),
    },
    { icon: Clock, label: 'Hours', value: CONTACT.hours },
  ]

  return (
    <>
      <Hero
        scene="signal"
        eyebrow="Contact"
        title="Talk to GCG."
        accent="GCG"
        lead="Tell us who you are and what you need: a student or a parent, a school, or a partner with a project. A real person reads every message."
      >
        <ButtonLink href="#message" arrow>
          Write to us
        </ButtonLink>
        <ButtonLink href={CONTACT.phones[0].href} outline>
          Call {CONTACT.phones[0].display}
        </ButtonLink>
      </Hero>

      <EquationBand topic="signal" />

      <Section tone="paper" decor="wave">
        <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
          <ul className="grid gap-4 sm:grid-cols-2">
            {details.map((detail, index) => (
              <Reveal
                as="li"
                key={detail.label}
                delay={stagger(index)}
                className={`${CARD} contact-card p-5 ${index === 0 ? 'sm:col-span-2' : ''}`}
              >
                <detail.icon size={22} aria-hidden="true" className="text-accent" />
                <span className={`${LABEL} mt-3 block`}>{detail.label}</span>
                <span className={VALUE}>{detail.value}</span>
              </Reveal>
            ))}
          </ul>

          <Reveal className={`${CARD} p-6 md:p-8`}>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
              Start with a subject line.
            </h2>
            <p className="mt-2 text-muted">
              These links open an email to us with the subject already filled in.
            </p>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {topics.map((topic) => (
                <li key={topic.subject} className="py-1">
                  <TextLink href={mailto(topic.subject)}>{topic.label}</TextLink>
                </li>
              ))}
            </ul>
            <p className="contact-socials mt-5 text-muted">
              You can also find us on{' '}
              {SOCIALS.map((social, index) => (
                <span key={social.href}>
                  {index > 0 && (index === SOCIALS.length - 1 ? ' and ' : ', ')}
                  <a href={social.href} target="_blank" rel="noopener noreferrer">
                    {social.label}
                  </a>
                </span>
              ))}
              .
            </p>
          </Reveal>
        </div>
      </Section>

      <Section
        id="message"
        layout="side"
        decor="pendulum"
        eyebrow="Write to us"
        title="Send us a message."
        intro="It goes straight to our inbox, and we answer by email."
      >
        <Reveal className="relative rounded-xl border border-line bg-surface p-6 md:p-8">
          <ContactForm />
        </Reveal>
      </Section>
    </>
  )
}
