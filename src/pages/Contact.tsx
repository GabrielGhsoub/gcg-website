import { TextLink } from '../components/Blocks'
import { Hero } from '../components/Hero'
import { Section } from '../components/Section'
import { CONTACT, mailto, SOCIALS } from '../site'

const topics = [
  { label: 'Book a free tutoring consultation', subject: 'Tutoring: free consultation' },
  { label: 'Ask for a VR demo session', subject: 'VR in schools: demo session' },
  { label: 'Ask about the Excellency Program', subject: 'Excellency Program enquiry' },
  { label: 'Discuss a research project', subject: 'Research and development project' },
]

export function Contact() {
  return (
    <>
      <Hero
        variant="compact"
        eyebrow="Contact"
        title="Talk to GCG."
        lead="Tell us who you are and what you need: a student or a parent, a school, or a partner with a project. A real person reads every message."
      />

      <Section>
        <div className="split split--top">
          <ul className="contact-list">
            <li className="contact-item">
              <span className="contact-item__label">Email</span>
              <span className="contact-item__value">
                <a href={mailto()}>{CONTACT.email}</a>
              </span>
            </li>
            {CONTACT.phones.map((phone) => (
              <li className="contact-item" key={phone.href}>
                <span className="contact-item__label">{phone.country}</span>
                <span className="contact-item__value">
                  <a href={phone.href}>{phone.display}</a>
                </span>
              </li>
            ))}
            <li className="contact-item">
              <span className="contact-item__label">Office</span>
              <span className="contact-item__value">
                {CONTACT.address[0]}
                <br />
                {CONTACT.address[1]}
              </span>
            </li>
            <li className="contact-item">
              <span className="contact-item__label">Hours</span>
              <span className="contact-item__value">{CONTACT.hours}</span>
            </li>
          </ul>

          <div className="panel">
            <h2>Start with a subject line.</h2>
            <p>These links open an email to us with the subject already filled in.</p>
            <ul className="link-list">
              {topics.map((topic) => (
                <li key={topic.subject}>
                  <TextLink href={mailto(topic.subject)}>{topic.label}</TextLink>
                </li>
              ))}
            </ul>
            <p>
              You can also find us on{' '}
              {SOCIALS.map((social, index) => (
                <span key={social.href}>
                  {index > 0 && (index === SOCIALS.length - 1 ? ' and ' : ', ')}
                  <a href={social.href} rel="noopener">
                    {social.label}
                  </a>
                </span>
              ))}
              .
            </p>
          </div>
        </div>
      </Section>
    </>
  )
}
