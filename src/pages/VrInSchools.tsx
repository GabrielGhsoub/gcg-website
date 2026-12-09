import {
  BookOpenCheck,
  Eye,
  Focus,
  GraduationCap,
  Headset,
  LifeBuoy,
  Orbit,
  Brain,
  Shapes,
  Users,
} from 'lucide-react'
import {
  ButtonLink,
  CARD,
  Cta,
  Definitions,
  Features,
  Photo,
  Split,
  SplitText,
} from '../components/Blocks'
import { EquationBand } from '../components/EquationBand'
import { Reveal, stagger } from '../components/Reveal'
import { Hero } from '../components/Hero'
import { Section } from '../components/Section'
import { mailto } from '../site'

const service = [
  {
    title: 'Equipment, supplied and set up',
    icon: Headset,
    text: 'VR headsets such as Meta Quest, with the apps installed and ready for class.',
  },
  {
    title: 'Teacher training',
    icon: GraduationCap,
    text: 'Workshops and guides that give your teachers confidence with the tools.',
  },
  {
    title: 'Lesson plans',
    icon: BookOpenCheck,
    text: 'Ready-to-use lessons aligned with the curriculum you already teach.',
  },
  {
    title: 'Ongoing support',
    icon: LifeBuoy,
    text: 'Technical and teaching support after launch, with troubleshooting and updates.',
  },
]

const reasons = [
  {
    title: 'See the invisible',
    icon: Eye,
    text: 'Atoms, molecules and planetary systems become things students can look at and move around.',
  },
  {
    title: 'Explore from the inside',
    icon: Orbit,
    text: 'The human body, space and microscopic worlds, experienced instead of described.',
  },
  {
    title: 'Hold attention',
    icon: Focus,
    text: 'Immersive lessons capture attention and build curiosity.',
  },
  {
    title: 'Remember more',
    icon: Brain,
    text: 'Learning by experience helps knowledge stay.',
  },
  {
    title: 'Use it your way',
    icon: Shapes,
    text: 'In lectures, labs, revision sessions and flipped classrooms.',
  },
  {
    title: 'Build wider skills',
    icon: Users,
    text: 'Collaboration, inquiry and digital literacy grow alongside the science.',
  },
]

const classroom = [
  {
    title: 'Biology',
    text: 'Anatomy in VR: organ layers in 3D, micro-anatomy and physiology.',
  },
  {
    title: 'Physics and astronomy',
    text: 'Planets, orbits and gravity, at a scale a textbook cannot show.',
  },
  {
    title: 'Chemistry',
    text: 'Molecules, bonds and chemical reactions, built and rotated by hand.',
  },
  {
    title: 'Across subjects',
    text: 'Links with geography, history and ethics.',
  },
]

const evidence = [
  {
    finding:
      'Students in an immersive VR classroom reported stronger immersion, presence and concentration than with video, and concentration was linked to better test results.',
    source:
      'Liu, C., Meng, S., Zheng, W., Zhou, Z., et al. (2025). Research on the impact of immersive virtual reality classroom on student experience and concentration. Virtual Reality, 29, 82.',
    doi: '10.1007/s10055-025-01153-w',
  },
  {
    finding:
      'Across comparative meta-analyses of online learning, virtual reality showed a larger learning effect than videoconferencing, most clearly in science and collaborative learning.',
    source:
      'Zhang, Y., Luo, H., Peng, S., Han, X., et al. (2025). Virtual reality or videoconferencing for online learning? Evidence from comparative meta-analyses. Applied Sciences, 15(11), 6293.',
    doi: '10.3390/app15116293',
  },
  {
    finding:
      'A meta-analysis of randomised trials in nursing education found that VR improved knowledge, skills and satisfaction. Critical thinking did not change significantly.',
    source:
      'Liu, K., Zhang, W., Li, W., Wang, T., et al. (2023). Effectiveness of virtual reality in nursing education: a systematic review and meta-analysis. BMC Medical Education, 23, 710.',
    doi: '10.1186/s12909-023-04662-x',
  },
]

const steps = [
  {
    title: 'Setup',
    text: 'Hardware and software chosen and installed to fit your budget.',
  },
  {
    title: 'Teacher workshops',
    text: 'Hands-on training sessions and detailed guides.',
  },
  {
    title: 'Lesson templates',
    text: 'Ready-to-use lessons your teachers can adapt.',
  },
  {
    title: 'Support',
    text: 'Troubleshooting and continuous updates.',
  },
  {
    title: 'Demo sessions',
    text: 'For staff and for students.',
  },
]

const pricing = [
  {
    title: 'People',
    text: 'The number of teachers trained and the size of the student body.',
  },
  {
    title: 'Headsets',
    text: 'The number of VR headsets the school needs.',
  },
  {
    title: 'Depth',
    text: 'How far the integration goes, from a basic setup to full curriculum design.',
  },
]

const demo = mailto('VR in schools: demo session')

export function VrInSchools() {
  return (
    <>
      <Hero
        scene="solid"
        eyebrow="VR in schools"
        title="Virtual reality that fits the lessons you already teach."
        accent="Virtual reality"
        lead="We help schools bring VR into science teaching: the equipment, the teacher training, the lesson plans, and the support that keeps it working."
      >
        <ButtonLink href={demo} arrow>
          Ask for a demo session
        </ButtonLink>
        <ButtonLink href="#evidence" outline>
          See the evidence
        </ButtonLink>
      </Hero>

      <Section
        eyebrow="The service"
        title="Everything a school needs to start, and to keep going."
        decor="lens"
      >
        <Features items={service} phone="compact" />
      </Section>

      <Section tone="navy" decor="orbit" eyebrow="Why VR">
        <Split>
          <SplitText id="why-vr" title="A new dimension in learning.">
            <p>
              Virtual reality goes beyond the textbook. Students learn complex ideas by experiencing
              them: standing beside a planet, looking inside the human body, turning a molecule
              around.
            </p>
          </SplitText>
          <Photo
            name="vr-classroom"
            alt="A class of secondary school students wearing VR headsets during a lesson"
            width={883}
            height={594}
            eager
          />
        </Split>
        <div className="mt-8 md:mt-14">
          <Features items={reasons} phone="row" labelledBy="why-vr" />
        </div>
      </Section>

      <Section eyebrow="In the classroom" title="Where VR earns its place." decor="hexagon">
        <Split top>
          <Photo
            name="vr-students"
            alt="Two pupils putting on VR headsets at their desks"
            width={960}
            height={540}
          />
          <Definitions items={classroom} />
        </Split>
      </Section>

      <EquationBand topic="sight" />

      <Section
        id="evidence"
        tone="paper"
        eyebrow="Research evidence"
        title="What the studies say."
        intro="Research on VR in education is growing fast. Three recent peer-reviewed studies:"
      >
        <ul className="grid gap-4 lg:grid-cols-3">
          {evidence.map((item, index) => (
            <Reveal
              as="li"
              key={item.doi}
              delay={stagger(index)}
              className={`${CARD} flex flex-col p-5 sm:p-6`}
            >
              <span aria-hidden="true" className="cite-index">
                [{index + 1}]
              </span>
              <p className="flex-1 text-lg leading-snug text-ink">{item.finding}</p>
              <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-muted">
                {item.source} <a href={`https://doi.org/${item.doi}`}>doi.org/{item.doi}</a>
              </p>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section eyebrow="Implementation" title="Step-by-step support." decor="pendulum">
        <Features items={steps} numbered />
      </Section>

      <Section
        tone="paper"
        layout="side"
        eyebrow="Pricing"
        title="Every school gets its own quote."
        intro="Every school has different needs, so we build a package around yours. Three things shape the price:"
      >
        <Features items={pricing} numbered />
      </Section>

      <Cta
        title="Bring your school into the future of learning."
        text="Ask for a demo session for your teachers and students, and see what a VR lesson looks like in your own school."
      >
        <ButtonLink href={demo} arrow>
          Ask for a demo session
        </ButtonLink>
      </Cta>
    </>
  )
}
