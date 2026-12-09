import {
  ArrowRight,
  Award,
  DoorOpen,
  FlaskConical,
  Glasses,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  MessagesSquare,
  Search,
} from 'lucide-react'
import { ButtonLink, CARD, Cta, Features, Photo, Split, SplitText } from '../components/Blocks'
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

const subjects = ['Physics', 'Mathematics', 'Chemistry', 'Biology']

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
              <li
                key={subject}
                className="rounded-full border border-line bg-surface px-3 py-1 text-sm font-medium text-muted"
              >
                {subject}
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

      <Section
        id="services"
        eyebrow="What we do"
        title="Four ways we work with students, schools and partners."
      >
        <ul className="grid gap-4 md:grid-cols-2">
          {services.map((service, index) => (
            <Reveal as="li" key={service.path} delay={stagger(index)}>
              <SmartLink
                href={url(service.path)}
                className={`${CARD} group flex h-full flex-col p-6 no-underline md:p-7`}
              >
                <service.icon size={26} aria-hidden="true" className="text-accent" />
                <h3 className="mt-4 font-display text-xl leading-snug font-bold text-ink md:text-2xl">
                  {service.title}
                </h3>
                <p className="mt-2 flex-1 leading-relaxed text-muted">{service.text}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors duration-200 group-hover:text-accent">
                  Learn more
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </span>
              </SmartLink>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section>
        <Split>
          <SplitText eyebrow="Who we are" title="A science culture movement, born in Lebanon.">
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
        eyebrow="What we stand for"
        title="Five values behind everything we teach and build."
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
