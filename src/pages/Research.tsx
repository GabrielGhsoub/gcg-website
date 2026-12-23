import { ChartNoAxesCombined, Leaf, Lightbulb, PackageCheck, Workflow } from 'lucide-react'
import { CollabFigure } from '../components/CollabFigure'
import { ButtonLink, Cta, Features, Photo, Split, SplitText, TextLink } from '../components/Blocks'
import { EquationBand } from '../components/EquationBand'
import { Reveal } from '../components/Reveal'
import { Hero } from '../components/Hero'
import { Section } from '../components/Section'
import { contactForm } from '../site'

const work = [
  {
    title: 'New ideas',
    icon: Lightbulb,
    text: 'We explore concepts and technologies early, and give promising ideas room to grow.',
  },
  {
    title: 'Product development',
    icon: PackageCheck,
    text: 'From concept to creation, we stay involved at every step until the result works and lasts.',
  },
  {
    title: 'Process optimisation',
    icon: Workflow,
    text: 'We improve how things are made and run: better quality, fewer wasted resources, lower cost.',
  },
  {
    title: 'Market and trend analysis',
    icon: ChartNoAxesCombined,
    text: 'Research into markets and competitors shows where the real opportunities are before we build.',
  },
  {
    title: 'Sustainability',
    icon: Leaf,
    text: 'We favour products and processes that reduce environmental impact.',
  },
]

const project = contactForm('research')

export function Research() {
  return (
    <>
      <Hero
        scene="field"
        eyebrow="Research and development"
        title="Turning ideas into working solutions."
        accent="working solutions"
        lead="Our research and development team takes an idea from the first question to a tested result, together with universities, research institutions and industry partners."
      >
        <ButtonLink href={project} arrow>
          Discuss a project
        </ButtonLink>
        <ButtonLink href="#projects" outline>
          See our work
        </ButtonLink>
      </Hero>

      <Section eyebrow="What we do" title="Research with a result in mind." decor="hexagon">
        <Features items={work} />
      </Section>

      <Section id="projects" tone="navy" decor="orbit" eyebrow="Current project">
        <Split>
          <SplitText title="Renewable energy optimisation.">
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
              <strong className="font-semibold text-ink">Next:</strong> a cybersecurity platform
              that uses machine learning to detect and stop threats. In preparation.
            </p>
            <p>
              <strong className="font-semibold text-ink">Prototype:</strong> a learning world for
              the browser, where students walk into the Solar System, an atom and a cell.
            </p>
            <p>
              <TextLink href="https://gabrielghsoub.github.io/gcg-learning-world/">
                Open the prototype
              </TextLink>
            </p>
          </SplitText>
          <Photo
            name="research-talk"
            alt="A researcher explaining data shown on a large screen"
            width={889}
            height={501}
            eager
          />
        </Split>
      </Section>

      <EquationBand topic="energy" />

      <Section tone="paper" decor="lens" eyebrow="Working together">
        <Split top>
          <SplitText title="We believe in collaboration." />
          <Reveal>
            <p className="text-lg leading-relaxed text-muted">
              Good research brings the right minds together. We work with research institutions,
              universities and industry partners, and we welcome new ones: a company with a
              technical problem, a lab with a result that deserves an application, or a team that
              needs scientific support.
            </p>
          </Reveal>
        </Split>
        <CollabFigure />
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
