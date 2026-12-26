import chst from './banks/chst.json'
import csp from './banks/csp.json'
import asp from './banks/asp.json'
import stsc from './banks/stsc.json'
import sms from './banks/sms.json'
import smp from './banks/smp.json'

export type Letter = 'A' | 'B' | 'C' | 'D'

export type Question = {
  n: number
  q: string
  o: string[]
  a: Letter
  ref: string
  d: number
}

export type PublicQuestion = Omit<Question, 'a' | 'ref'>

export type Exam = {
  slug: string
  code: string
  name: string
  summary: string
  domains: Record<number, string>
  questions: Question[]
  publishedPassMark?: { correct: number; total: number; label: string }
}

export const PRACTICE_GOAL = 70

const bank = (data: unknown) => data as Question[]

export const EXAMS: Exam[] = [
  {
    slug: 'chst',
    code: 'CHST',
    name: 'Construction Health and Safety Technician',
    summary: 'Full 200-question bank from the CRS SME practice batches, mapped to the BCSP CHST blueprint.',
    domains: {
      1: 'Hazard and risk identification and control',
      2: 'Emergency preparedness, incident investigation, and response',
      3: 'Safety program development, implementation, and sustainment',
      4: 'Leadership, communication, and training',
    },
    questions: bank(chst),
    publishedPassMark: { correct: 102, total: 175, label: 'Most recent BCSP-published CHST cut score we found (October 2019)' },
  },
  {
    slug: 'csp',
    code: 'CSP',
    name: 'Certified Safety Professional',
    summary: 'Reliability, process safety, ventilation, law, and management systems at the professional level.',
    domains: {
      1: 'Advanced sciences and math',
      2: 'Safety management systems',
      3: 'Ergonomics and human factors',
      4: 'Fire, electrical, and process safety',
      5: 'Industrial hygiene and environmental',
      6: 'Law, ethics, and training',
    },
    questions: bank(csp),
  },
  {
    slug: 'asp',
    code: 'ASP',
    name: 'Associate Safety Professional',
    summary: 'Math and science fundamentals, recordkeeping, fire science, industrial hygiene, and environmental basics.',
    domains: {
      1: 'Mathematics and sciences',
      2: 'Safety management and recordkeeping',
      3: 'Fire prevention and protection',
      4: 'Industrial hygiene and occupational health',
      5: 'Ergonomics, environmental, training, and ethics',
    },
    questions: bank(asp),
  },
  {
    slug: 'stsc',
    code: 'STSC',
    name: 'Safety Trained Supervisor Construction',
    summary: 'Field rules a construction supervisor applies daily: falls, trenches, scaffolds, electrical, and crew leadership.',
    domains: {
      1: 'Hazard identification and control',
      2: 'Safety programs and regulations',
      3: 'Emergency preparedness and incident response',
      4: 'Leadership, communication, and training',
    },
    questions: bank(stsc),
  },
  {
    slug: 'sms',
    code: 'SMS',
    name: 'Safety Management Specialist',
    summary: 'Management system basics, metrics, recordkeeping, training, and safety culture for managers.',
    domains: {
      1: 'Safety management systems and programs',
      2: 'Risk management and hazard control',
      3: 'Incident management and performance data',
      4: 'Leadership, communication, and training',
    },
    questions: bank(sms),
  },
  {
    slug: 'smp',
    code: 'SMP',
    name: 'Safety Management Professional',
    summary: 'Strategic safety management: governance, SIF prevention, ROI, EMR, HOP, and organizational change.',
    domains: {
      1: 'Management systems and governance',
      2: 'Risk and performance measurement',
      3: 'Leadership and culture',
      4: 'Legal, financial, and contractor management',
    },
    questions: bank(smp),
  },
]

export function getExam(slug: string) {
  return EXAMS.find((e) => e.slug === slug)
}

export function toPublicQuestions(exam: Exam): PublicQuestion[] {
  return exam.questions.map(({ n, q, o, d }) => ({ n, q, o, d }))
}
