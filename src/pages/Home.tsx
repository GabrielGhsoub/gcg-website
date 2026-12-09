import {
  ArrowRight,
  Atom,
  Award,
  Dna,
  DoorOpen,
  FlaskConical,
  Glasses,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  MessagesSquare,
  Search,
  Sigma,
} from 'lucide-react'
import { ButtonLink, Cta, Features, Photo, Split, SplitText } from '../components/Blocks'
import { EquationBand } from '../components/EquationBand'
import { Hero } from '../components/Hero'
import { Reveal, stagger } from '../components/Reveal'
import { Section } from '../components/Section'
import { SmartLink } from '../components/SmartLink'
import { CONTACT_PATH, mailto, url } from '../site'

const services = [
  {
    title: 'Science tutoring',
    text: 'Physics, mathematics, chemistry and biology, from school to university level, online or in person.',
    path: 'tutoring/',
    icon: GraduationCap,
  },
  {
    title: 'VR in schools',
    text: 'Virtual reality in science lessons: headsets set up, teachers trained, lesson plans matched to your curriculum.',
    path: 'vr-in-schools/',
    icon: Glasses,
  },
  {
    title: 'Excellency Program',
    text: 'Two intensive weeks of university-level science for the strongest final-year students.',
    path: 'excellency-program/',
    icon: Award,
  },
  {
    title: 'Research and development',
    text: 'Applied research that carries an idea through to a tested solution, starting with renewable energy.',
    path: 'research/',
    icon: FlaskConical,
  },
]

const subjects = [
  { name: 'Physics', icon: Atom },
  { name: 'Mathematics', icon: Sigma },
  { name: 'Chemistry', icon: FlaskConical },
  { name: 'Biology', icon: Dna },
]

const values = [
  {
    title: 'Accessibility',
    icon: DoorOpen,
    text: 'Science without barriers. Knowledge should be understandable and open to all.',
  },
  {
    title: 'Curiosity',
    icon: Search,
    text: 'We encourage questions, exploration and critical thinking.',
  },
  {
    title: 'Engagement',
    icon: MessagesSquare,
    text: 'Science is a dialogue, not a monologue.',
  },
  {
    title: 'Innovation',
    icon: Lightbulb,
    text: 'Ideas matter, and the paths that turn them into action matter just as much.',
  },
  {
    title: 'Humanization',
    icon: HeartHandshake,
    text: 'Science is done by people, for people.',
  },
]

export function Home() {
  return (
    <>
      <Hero
        scene="atom"
        home
        eyebrow="Building the future of science"
        title="Where science becomes human."
        accent="human"
        lead="GCG is a science education and research firm from Beirut. We tutor students, bring virtual reality into classrooms, stretch the strongest final-year students, and turn research into working solutions."
        aside={
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Subjects">
            {subjects.map((subject) => (
              <li key={subject.name} className="chip">
                <subject.icon size={15} aria-hidden="true" />
                {subject.name}
              </li>
            ))}
          </ul>
        }
      >
        <ButtonLink href="#services" arrow>
          See what we do
        </ButtonLink>
        <ButtonLink href={url(CONTACT_PATH)} outline>
          Contact us
        </ButtonLink>
      </Hero>

      <EquationBand topic="classic" />

      <Section
        id="services"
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

      <Section tone="navy" decor="orbit" eyebrow="Who we are">
        <Split>
          <SplitText title="A science culture movement, born in Lebanon.">
            <p>
              GCG is a community where science becomes accessible, engaging and part of everyday
              life. We exist to rebuild trust, curiosity and confidence in science, and to show that
              innovation, critical thinking and scientific excellence are possible here and now, not
              only elsewhere.
            </p>
            <p>
              We are based in Beirut and work internationally, with operations in France, the United
              Kingdom, the United States, the United Arab Emirates and Canada.
            </p>
          </SplitText>
          <Photo
            name="teacher-workshop"
            alt="A teacher explaining to a group of adults seated in a bright room"
            width={960}
            height={640}
          />
        </Split>
      </Section>

      <Section
        tone="paper"
        eyebrow="What we stand for"
        title="Five values behind everything we teach and build."
        decor="pendulum"
      >
        <Features items={values} />
      </Section>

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
    </>
  )
}
