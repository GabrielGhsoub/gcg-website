import { ButtonLink, Cta, Features, Photo } from '../components/Blocks'
import { Hero } from '../components/Hero'
import { ArrowIcon } from '../components/Icons'
import { Section } from '../components/Section'
import { CONTACT_PATH, url } from '../site'

const services = [
  {
    title: 'Science tutoring',
    text: 'Physics, mathematics, chemistry and biology, from school to university level, online or in person.',
    path: 'tutoring/',
  },
  {
    title: 'VR in schools',
    text: 'Virtual reality in science lessons: headsets set up, teachers trained, lesson plans matched to your curriculum.',
    path: 'vr-in-schools/',
  },
  {
    title: 'Excellency Program',
    text: 'Two intensive weeks of university-level science for the strongest final-year students.',
    path: 'excellency-program/',
  },
  {
    title: 'Research and development',
    text: 'Applied research that carries an idea through to a tested solution, starting with renewable energy.',
    path: 'research/',
  },
]

const values = [
  {
    title: 'Accessibility',
    text: 'Science without barriers. Knowledge should be understandable and open to all.',
  },
  {
    title: 'Curiosity',
    text: 'We encourage questions, exploration and critical thinking.',
  },
  {
    title: 'Engagement',
    text: 'Science is a dialogue, not a monologue.',
  },
  {
    title: 'Innovation',
    text: 'Ideas matter, and the paths that turn them into action matter just as much.',
  },
  {
    title: 'Humanization',
    text: 'Science is done by people, for people.',
  },
]

export function Home() {
  return (
    <>
      <Hero
        variant="home"
        eyebrow="Building the future of science"
        title="Where science becomes human."
        lead="GCG is a science education and research firm from Beirut. We tutor students, bring virtual reality into classrooms, stretch the strongest final-year students, and turn research into working solutions."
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
        <ol className="rows">
          {services.map((service, index) => (
            <li key={service.path} data-reveal>
              <a className="row" href={url(service.path)}>
                <span className="row__number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="row__title">{service.title}</h3>
                <p className="row__text">{service.text}</p>
                <span className="row__arrow">
                  <ArrowIcon />
                </span>
              </a>
            </li>
          ))}
        </ol>
      </Section>

      <Section surface>
        <div className="split">
          <div className="split__text" data-reveal>
            <p className="eyebrow">Who we are</p>
            <h2>A science culture movement, born in Lebanon.</h2>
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
          </div>
          <div className="split__media">
            <Photo
              name="teacher-workshop"
              alt="A teacher explaining to a group of adults seated in a bright room"
              width={960}
              height={640}
            />
          </div>
        </div>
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
      </Cta>
    </>
  )
}
