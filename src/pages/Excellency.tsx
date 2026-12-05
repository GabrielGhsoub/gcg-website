import { ButtonLink, Cta, Features, Photo } from '../components/Blocks'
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
    text: 'First-year university topics, met early and without the pressure of a first term.',
  },
  {
    title: 'A feel for the degree',
    text: 'A real sense of engineering, medicine and the sciences before choosing what to study.',
  },
  {
    title: 'University-style practice',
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
        eyebrow="Excellency Program"
        title="Two weeks of university-level science for your strongest students."
        lead="An intensive programme in physics, mathematics, chemistry and biology for final-year students at the top of their class."
      >
        <ButtonLink href={enquiry} arrow>
          Ask about the programme
        </ButtonLink>
        <ButtonLink href="#subjects" outline>
          See the subjects
        </ButtonLink>
      </Hero>

      <Section>
        <div className="split">
          <div className="split__text" data-reveal>
            <p className="eyebrow">Who it is for</p>
            <h2>Students who are ready for more than the syllabus.</h2>
            <p>
              The Excellency Program is for final-year high school students at the top of their
              class: strong in mathematics and at least one science, and thinking about engineering,
              medicine, pharmacy, computer science or a pure science degree.
            </p>
            <p>
              Schools offer it to the students they want to stretch, and to show what the first year
              of university really asks of them.
            </p>
          </div>
          <div className="split__media">
            <Photo
              name="vr-engineering"
              alt="Three students working together on a robotics project, one using a VR headset"
              width={960}
              height={524}
              eager
            />
          </div>
        </div>
      </Section>

      <Section
        id="subjects"
        surface
        eyebrow="Subjects"
        title="Four sciences, at university pace."
        intro="The topics are matched to each school’s curriculum. These are the kind of subjects we cover:"
      >
        <ul className="features features--4">
          {subjects.map((subject) => (
            <li className="feature" key={subject.name} data-reveal>
              <h3 className="feature__title">{subject.name}</h3>
              <ul className="ticks feature__text">
                {subject.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="What students take away" title="A clearer view of what comes next.">
        <Features items={outcomes} />
      </Section>

      <Section surface eyebrow="For schools" title="How a school books the programme.">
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
