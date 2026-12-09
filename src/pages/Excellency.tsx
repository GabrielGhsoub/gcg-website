import { Check, Compass, NotebookPen, Rocket } from 'lucide-react'
import { ButtonLink, CARD, Cta, Features, Photo, Split, SplitText } from '../components/Blocks'
import { EquationBand } from '../components/EquationBand'
import { Reveal, stagger } from '../components/Reveal'
import { Hero } from '../components/Hero'
import { Section } from '../components/Section'
import { mailto } from '../site'

const subjects = [
  {
    name: 'Physics',
    topics: [
      'Mechanics with calculus',
      'Electric and magnetic fields',
      'First steps in quantum physics',
    ],
  },
  {
    name: 'Mathematics',
    topics: [
      'Limits, derivatives and integrals in depth',
      'Differential equations',
      'Vectors and matrices',
    ],
  },
  {
    name: 'Chemistry',
    topics: [
      'Orbitals and bonding theory',
      'Thermodynamics and reaction rates',
      'Organic reaction mechanisms',
    ],
  },
  {
    name: 'Biology',
    topics: ['Molecular biology and genetics', 'Human physiology', 'How modern medicine reads DNA'],
  },
]

const outcomes = [
  {
    title: 'A head start',
    icon: Rocket,
    text: 'First-year university topics, met early and without the pressure of a first term.',
  },
  {
    title: 'A feel for the degree',
    icon: Compass,
    text: 'A real sense of engineering, medicine and the sciences before choosing what to study.',
  },
  {
    title: 'University-style practice',
    icon: NotebookPen,
    text: 'Problem sets of the kind universities set, worked through with guidance.',
  },
]

const booking = [
  {
    title: 'Tell us about your students',
    text: 'The year group, the curriculum they follow (IB, A Level, French or Lebanese Baccalaureate, or another) and roughly how many students you have in mind.',
  },
  {
    title: 'We shape the programme',
    text: 'Topics are matched to your curriculum. Dates, daily hours and group size are agreed with the school.',
  },
  {
    title: 'You receive a quote',
    text: 'The programme is priced per group. The fee depends on the number of students and the number of hours, so every school gets its own quote.',
  },
]

const enquiry = mailto('Excellency Program enquiry')

export function Excellency() {
  return (
    <>
      <Hero
        scene="helix"
        eyebrow="Excellency Program"
        title="Two weeks of university-level science for your strongest students."
        accent="university-level"
        lead="An intensive programme in physics, mathematics, chemistry and biology for final-year students at the top of their class."
      >
        <ButtonLink href={enquiry} arrow>
          Ask about the programme
        </ButtonLink>
        <ButtonLink href="#subjects" outline>
          See the subjects
        </ButtonLink>
      </Hero>

      <Section decor="triangle">
        <Split>
          <SplitText
            eyebrow="Who it is for"
            title="Students who are ready for more than the syllabus."
          >
            <p>
              The Excellency Program is for final-year high school students at the top of their
              class: strong in mathematics and at least one science, and thinking about engineering,
              medicine, pharmacy, computer science or a pure science degree.
            </p>
            <p>
              Schools offer it to the students they want to stretch, and to show what the first year
              of university really asks of them.
            </p>
          </SplitText>
          <Photo
            name="vr-engineering"
            alt="Three students working together on a robotics project, one using a VR headset"
            width={960}
            height={524}
            eager
          />
        </Split>
      </Section>

      <Section
        id="subjects"
        tone="navy"
        decor="orbit"
        eyebrow="Subjects"
        title="Four sciences, at university pace."
        intro="The topics are matched to each school’s curriculum. These are the kind of subjects we cover:"
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {subjects.map((subject, index) => (
            <Reveal as="li" key={subject.name} delay={stagger(index)} className={`${CARD} p-5`}>
              <h3 className="font-display text-lg leading-snug font-bold text-ink">
                {subject.name}
              </h3>
              <ul className="mt-3 space-y-2">
                {subject.topics.map((topic) => (
                  <li key={topic} className="flex gap-2.5 text-[0.9375rem] leading-snug text-muted">
                    <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
                    {topic}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </ul>
      </Section>

      <EquationBand topic="university" />

      <Section
        eyebrow="What students take away"
        title="A clearer view of what comes next."
        decor="wave"
      >
        <Features items={outcomes} />
      </Section>

      <Section
        tone="paper"
        layout="side"
        eyebrow="For schools"
        title="How a school books the programme."
      >
        <Features items={booking} numbered />
      </Section>

      <Cta
        title="Offer the Excellency Program at your school."
        text="Write to us with your year group and curriculum, and we will come back with a programme and a quote."
      >
        <ButtonLink href={enquiry} arrow>
          Ask about the programme
        </ButtonLink>
      </Cta>
    </>
  )
}
