import { Award, FlaskConical, Glasses, GraduationCap, type LucideIcon } from 'lucide-react'

export interface Service {
  title: string
  text: string
  path: string
  icon: LucideIcon
}

/** The four services, as the home page lists them (and the not-found page after it). */
export const services: Service[] = [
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
