import { ButtonLink, Cta, Features, Photo } from '../components/Blocks'
import { Hero } from '../components/Hero'
import { Section } from '../components/Section'
import { mailto } from '../site'

const work = [
  {
    title: 'New ideas',
    text: 'We explore concepts and technologies early, and give promising ideas room to grow.',
  },
  {
    title: 'Product development',
    text: 'From concept to creation, we stay involved at every step until the result works and lasts.',
  },
  {
    title: 'Process optimisation',
    text: 'We improve how things are made and run: better quality, fewer wasted resources, lower cost.',
  },
  {
    title: 'Market and trend analysis',
    text: 'Research into markets and competitors shows where the real opportunities are before we build.',
  },
  {
    title: 'Sustainability',
    text: 'We favour products and processes that reduce environmental impact.',
  },
]

const project = mailto('Research and development project')

export function Research() {
  return (
    <>
      <Hero
        eyebrow="Research and development"
        title="Turning ideas into working solutions."
        lead="Our research and development team takes an idea from the first question to a tested result, together with universities, research institutions and industry partners."
      >
        <ButtonLink href={project} arrow>
          Discuss a project
        </ButtonLink>
        <ButtonLink href="#projects" outline>
          See our work
        </ButtonLink>
      </Hero>

      <Section eyebrow="What we do" title="Research with a result in mind.">
        <Features items={work} />
      </Section>

      <Section id="projects" surface>
        <div className="split">
          <div className="split__text" data-reveal>
            <p className="eyebrow">Current project</p>
            <h2>Renewable energy optimisation.</h2>
            <p>
              Solar and wind power rise and fall with the weather, which makes them hard to fit into
              a power grid. We are developing an energy management system built to solve that.
            </p>
            <p>
              It uses predictive analytics and real-time data to balance supply and demand. The aim
              is to distribute energy more efficiently, rely less on fossil fuels, and support the
              move to sustainable energy.
            </p>
            <p>
              <strong>Next:</strong> a cybersecurity platform that uses machine learning to detect
              and stop threats. In preparation.
            </p>
          </div>
          <div className="split__media">
            <Photo
              name="research-talk"
              alt="A researcher explaining data shown on a large screen"
              width={889}
              height={501}
              eager
            />
          </div>
        </div>
      </Section>

      <Section>
        <div className="split split--top">
          <div className="split__text" data-reveal>
            <p className="eyebrow">Working together</p>
            <h2>We believe in collaboration.</h2>
          </div>
          <p className="section__intro section__intro--flush" data-reveal>
            Good research brings the right minds together. We work with research institutions,
            universities and industry partners, and we welcome new ones: a company with a technical
            problem, a lab with a result that deserves an application, or a team that needs
            scientific support.
          </p>
        </div>
      </Section>

      <Cta
        title="Have a problem worth researching?"
        text="Describe it in a few lines. We will tell you honestly whether and how we can help."
      >
        <ButtonLink href={project} arrow>
          Discuss a project
        </ButtonLink>
      </Cta>
    </>
  )
}
