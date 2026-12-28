import { type QuizQuestion, TRAINING_COURSES, type TrainingModule } from '@/lib/onboarding/training'

export type DocumentKind =
  | 'w4'
  | 'w2'
  | 'ssn_card'
  | 'drivers_license'
  | 'secondary_id'
  | 'per_diem_residence'

export type DocumentSlot = {
  kind: DocumentKind
  title: string
  description: string
  folder: string
  scannable: boolean
  perDiemOnly?: boolean
}

export const DOCUMENT_SLOTS: DocumentSlot[] = [
  {
    kind: 'w4',
    title: 'W-4 Withholding Certificate',
    description: 'Your completed and signed current-year IRS Form W-4.',
    folder: 'tax-forms/w-4',
    scannable: true,
  },
  {
    kind: 'w2',
    title: 'W-2 Wage Statement',
    description: 'Your most recent W-2, if requested for payroll setup.',
    folder: 'tax-forms/w-2',
    scannable: true,
  },
  {
    kind: 'ssn_card',
    title: 'Social Security Card',
    description: 'Front of your Social Security card. Make sure every number is readable.',
    folder: 'identification/social-security-card',
    scannable: true,
  },
  {
    kind: 'drivers_license',
    title: "ID #1: Driver's License",
    description: "Front and back of your valid driver's license or state ID.",
    folder: 'identification/drivers-license',
    scannable: true,
  },
  {
    kind: 'secondary_id',
    title: 'ID #2: Second Form of ID',
    description: 'A passport, passport card, birth certificate, or other government-issued ID.',
    folder: 'identification/second-id',
    scannable: true,
  },
  {
    kind: 'per_diem_residence',
    title: 'Per Diem: Lease or Utility Bill',
    description: "One lease or utility bill. The address must match the one on your driver's license.",
    folder: 'per-diem/proof-of-residence',
    scannable: true,
    perDiemOnly: true,
  },
]

export const DOCUMENT_KINDS = DOCUMENT_SLOTS.map((s) => s.kind) as [DocumentKind, ...DocumentKind[]]

export function slotFor(kind: string) {
  return DOCUMENT_SLOTS.find((s) => s.kind === kind)
}

export function requiredSlots(perDiem: boolean) {
  return DOCUMENT_SLOTS.filter((s) => s.kind !== 'w2' && (!s.perDiemOnly || perDiem))
}

export type SignableDoc = {
  key: string
  group: 'agreement' | 'training'
  version: string
  title: string
  summary: string
  body: string[]
  modules?: TrainingModule[]
  quiz?: QuizQuestion[]
  passMin?: number
}

const VERSION = '2026-12-28'

const AGREEMENTS: SignableDoc[] = [
  {
    key: 'document_waiver',
    group: 'agreement',
    version: VERSION,
    title: 'Document Authorization and Waiver',
    summary: 'Sign before you upload anything. It gives CRS permission to receive and keep your documents.',
    body: [
        'I, the undersigned employee or applicant, voluntarily provide personal documents to Controlled Risk Services ("CRS") through this onboarding portal. These may include tax forms (W-4, W-2), my Social Security card, government-issued identification, and proof of residence.',
        'I grant CRS the right and permission to receive, possess, store, copy, and use these documents and the information in them for employment purposes. This includes payroll, tax withholding and reporting, employment eligibility verification, background and licensing requirements, per diem eligibility, and compliance with federal, state, and client requirements.',
        'I understand CRS will keep these documents in access-restricted storage. Only authorized CRS personnel and service providers with a business need, or anyone required by law, will be able to see them. CRS will keep them for as long as employment, tax, and legal record-keeping rules require.',
        'I certify that every document I upload is genuine, belongs to me, and is accurate to the best of my knowledge. I understand that providing false or altered documents may lead to my application being withdrawn or my employment ending.',
        'I release CRS, its officers, and employees from claims arising from the authorized use of these documents as described above, except for claims arising from gross negligence or willful misconduct.',
        'I understand that my typed name and drawn signature below are my legal electronic signature and have the same effect as a handwritten signature.',
    ],
  },
  {
    key: 'code_of_conduct',
    group: 'agreement',
    version: VERSION,
    title: 'Code of Ethics and Code of Conduct',
    summary: 'The standards of honesty, safety, respect, and integrity every CRS employee follows.',
    body: [
      'Integrity. I will be honest in my work, timekeeping, reports, and records. I will not falsify documents, inspections, test results, or hours.',
      'Safety first. I will follow CRS and client safety rules, wear required PPE, and use my stop-work authority when a task is unsafe. I will report injuries, near misses, and hazards right away.',
      'Respect. I will treat coworkers, clients, and the public with respect. CRS does not tolerate harassment, discrimination, threats, violence, or retaliation of any kind.',
      'Drug- and alcohol-free workplace. I will not report to work or perform work under the influence of alcohol, illegal drugs, or misused prescription drugs, and I will comply with CRS and client testing requirements.',
      'Conflicts of interest and gifts. I will avoid conflicts between my personal interests and those of CRS or its clients, and I will not offer or accept bribes, kickbacks, or gifts meant to influence business decisions.',
      'Confidentiality and property. I will protect confidential CRS and client information, follow site access and security rules, and use company and client property only for authorized work.',
      'Compliance. I will follow all laws, regulations, and client requirements that apply to my work, including OSHA and NFPA 70E requirements where applicable.',
      'Speaking up. I will report suspected violations of this Code to my supervisor, to CRS management, or to HR. CRS prohibits retaliation against anyone who reports a concern in good faith.',
      'I understand that violating this Code may result in discipline, up to and including termination, and that I am expected to ask questions when I am unsure what the right action is.',
    ],
  },
  {
    key: 'handbook',
    group: 'agreement',
    version: VERSION,
    title: 'Employee Handbook Acknowledgment',
    summary: 'Confirms that you received the CRS policies on conduct, attendance, and safety, and agree to follow them.',
    body: [
      'I acknowledge that I have received access to the CRS Employee Handbook and understand that it is my responsibility to read and follow its policies, including conduct, attendance, timekeeping, uniform, safety, and reporting requirements.',
      'I understand that CRS may revise these policies at any time and that the most current version applies.',
      'I understand that this acknowledgment is not a contract of employment and that employment with CRS is at will unless a separate written agreement states otherwise.',
    ],
  },
  {
    key: 'confidentiality',
    group: 'agreement',
    version: VERSION,
    title: 'Confidentiality Agreement',
    summary: 'You agree to protect client, site, and security information.',
    body: [
      'During and after my employment, I will not disclose confidential information belonging to CRS or its clients. This includes site layouts, security procedures, schedules, access codes, client personnel information, and incident details.',
      'I will not photograph, record, or post client sites, incidents, or personnel to social media or any outside party without written authorization.',
      'I will return all CRS and client property, credentials, and materials when my employment ends or when asked.',
    ],
  },
]

const TRAINING_DOCS: SignableDoc[] = TRAINING_COURSES.map((course) => ({
  key: `training_${course.slug}`,
  group: 'training',
  version: VERSION,
  title: `Training: ${course.title}`,
  summary: course.summary,
  body: [
    `I confirm that I completed the CRS ${course.title} training and passed its knowledge check.`,
    'I will follow these practices on every CRS assignment, and I will ask my supervisor before performing any task I do not fully understand.',
  ],
  modules: course.modules,
  quiz: course.quiz,
  passMin: course.passMin,
}))

export const SIGNABLE_DOCS: SignableDoc[] = [...AGREEMENTS, ...TRAINING_DOCS]

export function signableFor(key: string) {
  return SIGNABLE_DOCS.find((d) => d.key === key)
}

export const STATUS_LABEL: Record<string, string> = {
  in_progress: 'In progress',
  submitted: 'Submitted for review',
  needs_changes: 'Changes requested',
  approved: 'Approved',
}

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024
export const ALLOWED_UPLOAD_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
