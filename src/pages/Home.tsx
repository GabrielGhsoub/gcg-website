import {
  Atom,
  Dna,
  DoorOpen,
  FlaskConical,
  HeartHandshake,
  Lightbulb,
  MessagesSquare,
  Search,
  Sigma,
} from 'lucide-react'
import { ButtonLink, Features, Photo, Split, SplitText } from '../components/Blocks'
import { EquationBand } from '../components/EquationBand'
import { Hero } from '../components/Hero'
import { Section } from '../components/Section'
import { ContactCta, ServicesSection } from '../components/ServicesSection'
import { CONTACT_PATH, url } from '../site'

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

      <ServicesSection id="services" />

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

      <ContactCta />
    </>
  )
}
