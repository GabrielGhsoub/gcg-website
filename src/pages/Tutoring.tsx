import { Atom, Dna, FlaskConical, Sigma } from 'lucide-react'
import {
  ButtonLink,
  Cta,
  Definitions,
  Features,
  Photo,
  Split,
  SplitText,
} from '../components/Blocks'
import { EquationBand } from '../components/EquationBand'
import { Hero } from '../components/Hero'
import { Section } from '../components/Section'
import { mailto } from '../site'

const subjects = [
  {
    title: 'Physics',
    icon: Atom,
    text: 'Mechanics, electromagnetism, thermodynamics, optics, quantum physics and relativity, learned by solving real problems.',
  },
  {
    title: 'Mathematics',
    icon: Sigma,
    text: 'Algebra, calculus and statistics: the analytical foundation every science depends on.',
  },
  {
    title: 'Chemistry',
    icon: FlaskConical,
    text: 'Organic, inorganic and physical chemistry, from bonding and reactions to solutions and thermodynamics.',
  },
  {
    title: 'Biology',
    icon: Dna,
    text: 'Cell biology, genetics and human physiology, with the biochemistry and biophysics behind them.',
  },
]

const programmes = [
  {
    title: 'French Baccalaureate',
    text: 'For Collège and Lycée students. Courses follow the French national curriculum and prepare for the baccalaureate exams.',
  },
  {
    title: 'Lebanese Baccalaureate and other tracks',
    text: 'Flexible support for the Lebanese Baccalaureate and other curricula, shaped around what each student needs.',
  },
  {
    title: 'International programmes',
    text: 'IB Physics at Standard and Higher Level, AP Physics 1, 2 and C, A Level Physics and Cambridge IGCSE Physics.',
  },
  {
    title: 'University level',
    text: 'For undergraduates and postgraduates: electromagnetism, thermodynamics, optics, quantum, statistical and solid state physics, relativity, classical mechanics, algebra and calculus.',
  },
  {
    title: 'PASS preparation (France)',
    text: 'Preparation courses for first-year health studies in France, in biophysics, biochemistry and cell biology. Taught online around the student’s timetable; the first meeting is free.',
  },
  {
    title: 'Modern physics',
    text: 'From quantum mechanics to relativity, for curious learners at any level.',
  },
]

const steps = [
  {
    title: 'A first conversation',
    text: 'We start with a free consultation to understand where the student stands, what they are aiming for and when they are available.',
  },
  {
    title: 'A plan that fits',
    text: 'Every student learns differently, so the method, the pace and the material are adapted to the student, not the other way round.',
  },
  {
    title: 'Steady progress',
    text: 'Regular sessions, online or in person, with flexible scheduling and a clear view of what is improving.',
  },
]

const consultation = mailto('Tutoring: free consultation')

export function Tutoring() {
  return (
    <>
      <Hero
        scene="wave"
        eyebrow="Science tutoring"
        title="Tutoring that makes science click."
        accent="click"
        lead="Physics, mathematics, chemistry and biology, taught by tutors with science and engineering degrees. From school to university level, online or in person."
      >
        <ButtonLink href={consultation} arrow>
          Book a free consultation
        </ButtonLink>
        <ButtonLink href="#programmes" outline>
          See the programmes
        </ButtonLink>
      </Hero>

      <Section
        eyebrow="Subjects"
        title="Four sciences, taught for understanding."
        intro="We never assume what a student already knows. We find the gap, explain the idea plainly, and practise until it holds."
        decor="wave"
      >
        <Features items={subjects} />
      </Section>

      <EquationBand topic="school" />

      <Section
        id="programmes"
        tone="paper"
        layout="side"
        eyebrow="Programmes"
        title="Support for the curriculum you are following."
      >
        <Definitions items={programmes} />
      </Section>

      <Section tone="navy" decor="orbit">
        <Split>
          <Photo
            name="teacher-workshop"
            alt="A tutor speaking with a group of students who are listening and taking part"
            width={960}
            height={640}
          />
          <SplitText
            eyebrow="Why families choose GCG"
            title="Experienced tutors, personal attention, real results."
          >
            <p>
              Our tutors hold degrees in physics, chemistry and engineering, and teach the subjects
              they know best. Each student gets teaching matched to the way they learn, at times
              that suit them.
            </p>
            <p>
              The goal is simple: help the student succeed, with progress they and their parents can
              see.
            </p>
          </SplitText>
        </Split>
      </Section>

      <Section eyebrow="How it works" title="Three steps to get started." decor="triangle">
        <Features items={steps} numbered />
      </Section>

      <Cta
        title="Start with a free consultation."
        text="Tell us the subject, the level and the curriculum. We will suggest a plan and a tutor."
      >
        <ButtonLink href={consultation} arrow>
          Book a free consultation
        </ButtonLink>
      </Cta>
    </>
  )
}
