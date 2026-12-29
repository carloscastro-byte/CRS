// What a new hire completes. The documents themselves are NOT in this repo:
// they are loaded by an admin and stored encrypted in the database.

import { TRAINING_COURSES, type QuizQuestion, type TrainingModule } from './training'

export type SignField = { label?: string; hidden?: boolean; preset?: boolean; required?: boolean; sensitive?: boolean; type?: 'date' | 'text'; format?: 'ssn' }

export type Box = { page: number; x: number; y: number; width: number; height: number }

export type LibraryDoc = { key: string; title: string; source?: string }

type Base = { key: string; title: string; section: SectionKey; summary: string; optional?: boolean; perDiemOnly?: boolean }

export type SignItem = Base & {
  type: 'sign'
  /** Library document signed by the hire. */
  doc: string
  /** Training deck that has to be viewed in full before signing. */
  deck?: string
  links?: { label: string; href: string }[]
  /** Set by HR for each hire instead of coming from the shared library. */
  personal?: boolean
  statement: string
  /** PDF form fields the portal fills in itself. */
  auto?: { name?: string[]; signature?: string[]; date?: string[]; project?: string[]; position?: string[] }
  /** Exactly one box in each group has to be checked. */
  chooseOne?: { label: string; fields: string[]; optional?: boolean }[]
  fields?: Record<string, SignField>
  /** Only form fields whose names start with one of these are shown. */
  show?: string[]
  /** Boxes the portal adds to forms that have no fillable signature or date. */
  boxes?: Record<string, Box>
  /** Official copy an admin can load with one click. */
  source?: string
}

export type UploadItem = Base & {
  type: 'upload'
  maxFiles: number
  steps: string[]
  links?: { label: string; href: string }[]
}

/** An agreement or course written in code rather than uploaded as a PDF. */
export type TextItem = Base & {
  type: 'text'
  version: string
  body: string[]
  statement: string
  modules?: TrainingModule[]
  quiz?: QuizQuestion[]
  passMin?: number
}

export type Item = SignItem | UploadItem | TextItem

/** Has to be signed before any ID or tax form is accepted. */
export const AUTHORIZATION_KEY = 'document-authorization'

export const SECTIONS = {
  policies: 'Policies and agreements',
  forms: 'Employment forms',
  uploads: 'Tax forms and ID',
  training: 'Required training',
  courses: 'Courses and knowledge checks',
} as const
export type SectionKey = keyof typeof SECTIONS

const W4_SOURCE = 'https://www.irs.gov/pub/irs-pdf/fw4.pdf'
const W4 = 'topmostSubform[0].Page1[0].'

const ACK = { name: ['full_name'], signature: ['signature'], date: ['date'], project: ['project'] }

const DOCUMENT_AUTHORIZATION = [
  'I, the undersigned employee or applicant, voluntarily provide personal documents to Controlled Risk Services ("CRS") through this onboarding portal. These may include tax forms (W-4, W-2), my Social Security card, government-issued identification, and proof of residence.',
  'I grant CRS the right and permission to receive, possess, store, copy, and use these documents and the information in them for employment purposes. This includes payroll, tax withholding and reporting, employment eligibility verification, background and licensing requirements, per diem eligibility, and compliance with federal, state, and client requirements.',
  'I understand CRS will keep these documents in access-restricted storage. Only authorized CRS personnel and service providers with a business need, or anyone required by law, will be able to see them. CRS will keep them for as long as employment, tax, and legal record-keeping rules require.',
  'I certify that every document I upload is genuine, belongs to me, and is accurate to the best of my knowledge. I understand that providing false or altered documents may lead to my application being withdrawn or my employment ending.',
  'I release CRS, its officers, and employees from claims arising from the authorized use of these documents as described above, except for claims arising from gross negligence or willful misconduct.',
  'I understand that my typed name and drawn signature below are my legal electronic signature and have the same effect as a handwritten signature.',
]

export const ITEMS: Item[] = [
  {
    key: 'employee-handbook',
    type: 'text',
    section: 'policies',
    version: '2026-12-28.2',
    title: 'CRS Employee Handbook',
    summary: 'Core values and code of conduct, uniform and PPE, and the BCSP certification program. Read it all, then agree.',
    body: [
      'This handbook explains what Controlled Risk Services ("CRS") expects from every employee and what you can expect from CRS. It applies on every assignment, at every client site, and whenever you represent CRS. It works alongside the CRS Code of Ethics and Conduct, the Drug-Free Workplace Policy, and the CRS Safety Manual. Where a client site has a stricter rule, the stricter rule applies.',
    ],
    modules: [
      {
        title: '1. Code of Conduct',
        points: [
          'Our core values are Integrity, Protection, and Excellence. Every rule in this code comes from them, and every CRS employee is expected to live them on every shift.',
          'Integrity: Unwavering commitment to honesty and ethical conduct in all operations. Do the right thing when no one is watching, tell the truth about what you see, and own your mistakes.',
          'Protection: Safeguarding workers, assets, and communities through expert risk management. Safety comes first in every decision; never trade it for speed, cost, or convenience.',
          'Excellence: Delivering superior results that exceed industry standards and expectations. Know your job, keep learning, and leave every site safer than you found it.',
          'Act with honesty and integrity. Never falsify time records, inspection reports, permits, training records, or any other document.',
          'Treat coworkers, client staff, subcontractors, and the public with respect. CRS does not tolerate harassment, discrimination, threats, bullying, or violence of any kind.',
          'Report to work on time, fit for duty, and free from the influence of alcohol, illegal drugs, or misused medication.',
          'Follow the instructions of your CRS lead and the client site rules. If an instruction is unsafe or unclear, stop and ask before you act.',
          'Protect confidential client and CRS information, including site layouts, security procedures, schedules, and incident details. Do not post photos or details of client sites on social media.',
          'Avoid conflicts of interest. Do not accept gifts, payments, or favors from clients, vendors, or subcontractors that could influence your judgment.',
          'Report safety concerns, violations, and misconduct to your CRS lead or to CRS management. CRS does not retaliate against anyone who reports in good faith.',
          'Violations of this code can lead to discipline, up to and including termination.',
        ],
      },
      {
        title: '2. CRS Uniform and PPE: Every Shift',
        points: [
          'You must wear the full CRS uniform on every shift, with no exceptions: a CRS-issued shirt and work pants.',
          'CRS shirts must be clean, in good repair, and worn as the outer layer so the CRS logo is visible. In cold weather, wear CRS-approved outerwear or keep the CRS shirt visible.',
          'Pants must be durable, full-length work pants in good condition. Shorts, sweatpants, leggings, and pants with holes or tears are not allowed.',
          'Required PPE must be worn on every shift: hard hat, safety glasses, high-visibility vest or shirt, and safety-toe boots, plus hearing protection, gloves, and any other PPE the task, permit, or client site requires.',
          'Inspect your PPE before every shift. Report damaged or missing items to your CRS lead right away, and do not start work until they are replaced.',
          'If you arrive without your uniform or PPE, you will not be allowed to start work until you are in compliance. Repeated violations lead to discipline.',
          'Uniforms and PPE issued by CRS remain CRS property and must be returned when your employment ends.',
        ],
      },
      {
        title: '3. BCSP Certification Program',
        points: [
          'CRS invests in professional safety credentials. Every employee who does not already hold a Board of Certified Safety Professionals (BCSP) certification is expected to make a genuine effort to earn one, such as the CHST, STSC, ASP, or CSP.',
          'Prepare using the CRS study guide and practice tests in the CRS portal under Training, then Practice exams (/training/credentials). Your progress there shows CRS that you are actively working toward certification.',
          'When you are consistently passing the CRS practice tests and feel ready, tell your CRS lead before you register for the exam.',
          'CRS will reimburse your exam fee for the sitting at which you pass the BCSP exam. Submit your official BCSP pass result and your payment receipt to CRS to receive the reimbursement.',
          'CRS does not reimburse failed attempts. Keep studying with the CRS guide and practice tests before scheduling another sitting.',
          'Employees who already hold a BCSP certification must keep it current and tell CRS of any change in its status.',
        ],
      },
      {
        title: '4. General Policies',
        points: [
          'CRS is an equal opportunity employer and makes employment decisions without regard to race, color, religion, sex, national origin, age, disability, genetic information, veteran status, or any other legally protected characteristic.',
          'Clock in and out for every shift and report your time accurately. Correct any missed punch with your CRS lead within 24 hours.',
          'Report every injury, near miss, and unsafe condition to your CRS lead right away, and in writing before the end of your shift. You have the authority and the duty to stop work that presents imminent danger.',
          'Employment with CRS is at will. This handbook is not a contract, and CRS may update it at any time. When it changes, you will be asked to read and agree to the new version.',
        ],
      },
    ],
    statement:
      'I have read the CRS Employee Handbook, including the CRS core values and Code of Conduct, the uniform and PPE requirements for every shift, and the BCSP certification program, and I agree to follow it.',
  },
  {
    key: 'code-of-conduct',
    type: 'sign',
    section: 'policies',
    doc: 'code-of-conduct',
    title: 'Code of Ethics and Conduct',
    summary: 'CRS-ETH-001. Read every section, then sign the acknowledgment.',
    statement: 'I have read and understand the CRS Code of Conduct and agree to follow it.',
    auto: { name: ['coc_name'], signature: ['coc_signature'], date: ['coc_date'] },
  },
  {
    key: 'drug-free-policy',
    type: 'sign',
    section: 'policies',
    doc: 'drug-free-policy',
    title: 'Drug-Free Workplace Policy',
    summary: 'CRS-HR-001. Read and sign.',
    statement: 'I have received and read the CRS Drug-Free Workplace Policy and agree to follow it.',
    auto: { name: ['dfwp_name'], signature: ['dfwp_signature'], date: ['dfwp_date'] },
  },
  {
    key: 'safety-manual',
    type: 'sign',
    section: 'policies',
    doc: 'safety-manual',
    title: 'CRS Safety Manual',
    summary: 'CRS-HSE-001. Read the manual, then sign the agreement to follow it.',
    statement:
      'I acknowledge that I have received and read the CRS Safety Manual, document CRS-HSE-001. I agree to follow it and to ask my CRS lead when I am unsure what a requirement means. I have the authority and the duty to stop work that presents imminent danger.',
  },
  {
    key: 'confidentiality',
    type: 'text',
    section: 'policies',
    version: '2026-12-28',
    title: 'Confidentiality agreement',
    summary: 'You agree to protect client, site, and security information.',
    body: [
      'During and after my employment, I will not disclose confidential information belonging to CRS or its clients. This includes site layouts, security procedures, schedules, access codes, client personnel information, and incident details.',
      'I will not photograph, record, or post client sites, incidents, or personnel to social media or any outside party without written authorization.',
      'I will return all CRS and client property, credentials, and materials when my employment ends or when asked.',
    ],
    statement: 'I have read this agreement and agree to its terms.',
  },
  {
    key: 'offer-letter',
    type: 'sign',
    section: 'policies',
    doc: 'offer-letter',
    personal: true,
    title: 'Offer letter',
    summary: 'Prepared for you by CRS.',
    statement: 'I have read this offer letter and accept its terms.',
  },
  {
    key: 'employment-agreement',
    type: 'sign',
    section: 'policies',
    doc: 'employment-agreement',
    personal: true,
    title: 'Employment agreement',
    summary: 'Prepared for you by CRS.',
    statement: 'I have read this employment agreement and agree to its terms.',
  },
  {
    key: 'background-check',
    type: 'sign',
    section: 'forms',
    doc: 'background-check',
    title: 'Background check authorization',
    summary: 'Read the disclosure, fill in your information, and sign.',
    statement: 'I have read the disclosure and authorize the background check described in this form.',
    links: [
      {
        label: 'Read first: A Summary of Your Rights Under the Fair Credit Reporting Act (CFPB)',
        href: 'https://www.consumerfinance.gov/rules-policy/regulations/1022/2024-01-01/k/',
      },
    ],
    auto: { name: ['printed_name'], signature: ['applicant_signature'], date: ['signature_date'] },
    chooseOne: [{ label: 'Request a copy of any consumer report obtained about me (where required by state law)', fields: ['copy_yes', 'copy_no'] }],
    fields: {
      full_legal_name: { required: true },
      dob: { label: 'Date of birth', type: 'date', required: true, sensitive: true },
      ssn: { label: 'Social Security number', required: true, sensitive: true },
      dl_number: { sensitive: true },
      address: { required: true },
      city_state_zip: { required: true },
      phone: { required: true },
      email: { required: true },
      prior_addresses_2: { label: 'Prior addresses (continued)' },
    },
  },
  {
    key: 'drug-test-consent',
    type: 'sign',
    section: 'forms',
    doc: 'drug-test-consent',
    title: 'Drug and alcohol testing consent',
    summary: 'CRS-HR-002. Pre-placement testing consent.',
    statement: 'I have read the drug and alcohol testing consent and agree to its terms.',
    auto: {
      name: ['donor_name'],
      signature: ['donor_signature'],
      date: ['donor_sign_date'],
      project: ['donor_project'],
      position: ['donor_position'],
    },
    fields: {
      donor_dob: { label: 'Date of birth', type: 'date', required: true, sensitive: true },
      donor_phone: { required: true },
      reason_preplacement: { preset: true },
      reason_suspicion: { hidden: true },
      reason_postincident: { hidden: true },
      reason_random: { hidden: true },
      reason_rtd: { hidden: true },
      reason_client: { hidden: true },
      reason_incident: { hidden: true },
      crs_rep: { hidden: true },
      crs_date: { hidden: true },
      collection_site: { hidden: true },
      ccf_number: { hidden: true },
      test_type: { hidden: true },
    },
  },
  {
    key: 'direct-deposit',
    type: 'sign',
    section: 'forms',
    doc: 'direct-deposit',
    title: 'Direct deposit authorization',
    summary: 'Where your pay goes. Then upload a voided check or bank letter.',
    statement: 'I authorize CRS and its payroll provider to deposit my pay as described in this form.',
    auto: { name: ['dd_name'], signature: ['dd_signature'], date: ['dd_date'] },
    chooseOne: [
      { label: 'Primary account type', fields: ['dd1_checking', 'dd1_savings'] },
      { label: 'Second account type (only if you add one)', fields: ['dd2_checking', 'dd2_savings'], optional: true },
    ],
    fields: {
      dd_empid: { label: 'Employee ID (if you have one)' },
      dd_email: { required: true },
      dd_phone: { required: true },
      dd1_bank: { label: 'Primary account: bank name', required: true },
      dd1_routing: { label: 'Primary account: routing number (9 digits)', required: true, sensitive: true },
      dd1_account: { label: 'Primary account: account number', required: true, sensitive: true },
      dd1_all: { label: 'Deposit my entire net pay to the primary account' },
      dd1_amount: { label: 'Or an amount or percent' },
      dd2_bank: { label: 'Second account: bank name' },
      dd2_routing: { label: 'Second account: routing number', sensitive: true },
      dd2_account: { label: 'Second account: account number', sensitive: true },
    },
  },
  {
    key: AUTHORIZATION_KEY,
    type: 'text',
    section: 'uploads',
    version: '2026-12-28',
    title: 'Document authorization and waiver',
    summary: 'Sign this first. It gives CRS permission to receive and keep your documents.',
    body: DOCUMENT_AUTHORIZATION,
    statement: 'I have read this authorization and agree to its terms.',
  },
  {
    key: 'w4',
    type: 'sign',
    section: 'uploads',
    doc: 'w4',
    source: W4_SOURCE,
    title: 'Form W-4',
    summary: 'Fill in and sign the official IRS withholding form. Steps 2 to 4 only if they apply to you.',
    statement: 'Under penalties of perjury, I declare that this certificate, to the best of my knowledge and belief, is true, correct, and complete.',
    links: [
      { label: 'IRS withholding estimator', href: 'https://www.irs.gov/w4app' },
      { label: 'Form W-4 on irs.gov', href: W4_SOURCE },
    ],
    show: ['topmostSubform[0].Page1[0].'],
    auto: { signature: ['employee_signature'], date: ['employee_date'] },
    boxes: {
      employee_signature: { page: 0, x: 98, y: 92, width: 355, height: 20 },
      employee_date: { page: 0, x: 462, y: 92, width: 114, height: 20 },
    },
    chooseOne: [{ label: 'Step 1(c): Filing status', fields: [`${W4}c1_1[0]`, `${W4}c1_1[1]`, `${W4}c1_1[2]`] }],
    fields: {
      [`${W4}Step1a[0].f1_01[0]`]: { label: 'Step 1(a): First name and middle initial', required: true },
      [`${W4}Step1a[0].f1_02[0]`]: { label: 'Step 1(a): Last name', required: true },
      [`${W4}Step1a[0].f1_03[0]`]: { label: 'Step 1(a): Address', required: true },
      [`${W4}Step1a[0].f1_04[0]`]: { label: 'Step 1(a): City or town, state, and ZIP code', required: true },
      [`${W4}f1_05[0]`]: { label: 'Step 1(b): Social Security number', required: true, sensitive: true, format: 'ssn' },
      [`${W4}c1_1[0]`]: { label: 'Single or Married filing separately' },
      [`${W4}c1_1[1]`]: { label: 'Married filing jointly or Qualifying surviving spouse' },
      [`${W4}c1_1[2]`]: { label: 'Head of household (only if you are unmarried and pay more than half the costs of keeping up a home for yourself and a qualifying individual)' },
      [`${W4}c1_2[0]`]: { label: 'Step 2(c): There are only two jobs total (you and your spouse, if married filing jointly). Do the same on the W-4 for the other job.' },
      [`${W4}Step3_ReadOrder[0].f1_06[0]`]: { label: 'Step 3(a): Qualifying children under age 17, times $2,300 ($)' },
      [`${W4}f1_07[0]`]: { label: 'Step 3(b): Other dependents, times $500 ($)' },
      [`${W4}f1_08[0]`]: { label: 'Step 3: Total credits, 3(a) plus 3(b) ($)' },
      [`${W4}f1_09[0]`]: { label: 'Step 4(a): Other income not from jobs ($)' },
      [`${W4}f1_10[0]`]: { label: 'Step 4(b): Deductions from the worksheet on page 7 ($)' },
      [`${W4}f1_11[0]`]: { label: 'Step 4(c): Extra withholding each pay period ($)' },
      [`${W4}c1_3[0]`]: { label: 'Exempt: I claim exemption from withholding for 2027 and meet both conditions on page 3' },
      [`${W4}f1_12[0]`]: { hidden: true },
      [`${W4}f1_13[0]`]: { hidden: true },
      [`${W4}f1_14[0]`]: { hidden: true },
    },
  },
  {
    key: 'identity-documents',
    type: 'upload',
    section: 'uploads',
    title: 'Identity and work authorization (Form I-9)',
    summary: 'You choose which acceptable documents to provide.',
    maxFiles: 6,
    steps: [
      'Provide either one document from List A, or one from List B plus one from List C. The choice is yours.',
      'List A examples: U.S. passport, Permanent Resident Card, Employment Authorization Document.',
      'List B example: state driver\'s license or ID card. List C examples: unrestricted Social Security card, certified U.S. birth certificate.',
      'Photograph the front and back of each document you choose.',
      'Bring the originals on your first day. CRS must examine them; photos alone do not complete Form I-9.',
    ],
    links: [{ label: 'Full list of acceptable documents (USCIS)', href: 'https://www.uscis.gov/i-9-central/form-i-9-acceptable-documents' }],
  },
  {
    key: 'bank-proof',
    type: 'upload',
    section: 'uploads',
    title: 'Voided check or bank letter',
    summary: 'Shows the account on your direct deposit form.',
    maxFiles: 2,
    steps: ['Upload a voided check or a direct deposit letter from your bank showing the routing and account numbers.'],
  },
  {
    key: 'per-diem-residence',
    type: 'upload',
    section: 'uploads',
    perDiemOnly: true,
    title: 'Per diem: lease or utility bill',
    summary: 'Shows your permanent residence for per diem.',
    maxFiles: 4,
    steps: ['Upload one lease or utility bill. The address must match the one CRS has on file for you.'],
  },
  {
    key: 'profile-photo',
    type: 'upload',
    section: 'uploads',
    optional: true,
    title: 'Profile photo',
    summary: 'Head and shoulders, plain background.',
    maxFiles: 1,
    steps: ['CRS uses this photo publicly only if you give consent in the Consultant Acknowledgment.'],
  },
  {
    key: 'training-misconduct',
    type: 'sign',
    section: 'training',
    deck: 'deck-misconduct',
    doc: 'ack-misconduct',
    title: 'Sexual Misconduct Prevention and Professional Conduct',
    summary: 'Go through every slide, then sign the Consultant Acknowledgment.',
    statement: 'I have completed this training, and I have read and agree to the statements I checked.',
    auto: {
      name: ['full_name', 'photo_full_name'],
      signature: ['signature', 'photo_signature'],
      date: ['date', 'photo_date'],
      project: ['project'],
    },
    chooseOne: [{ label: 'May CRS use your profile photo and name on its website and in marketing?', fields: ['photo_consent_yes', 'photo_consent_no'] }],
    fields: {
      photo_consent_yes: { label: 'I consent. CRS may use my photo and name.' },
      photo_consent_no: { label: 'I do not consent. Please do not use my photo.' },
    },
  },
  {
    key: 'training-temperament',
    type: 'sign',
    section: 'training',
    deck: 'deck-temperament',
    doc: 'ack-temperament',
    title: 'Temperament Control and De-escalation',
    summary: 'Go through every slide, then sign.',
    statement: 'I have completed this training, and I have read and agree to the statements I checked.',
    auto: ACK,
  },
  {
    key: 'training-mep',
    type: 'sign',
    section: 'training',
    deck: 'deck-mep',
    doc: 'ack-mep',
    title: 'Data Center Electrical and MEP Safety',
    summary: 'Electrical, mechanical, plumbing, and commissioning (L1 to L5) in data centers.',
    statement: 'I have completed this training, and I have read and agree to the statements I checked.',
    auto: ACK,
  },
  {
    key: 'training-excavation',
    type: 'sign',
    section: 'training',
    deck: 'deck-excavation',
    doc: 'ack-excavation',
    title: 'Excavation and Trenching',
    summary: 'Go through every slide, then sign.',
    statement: 'I have completed this training, and I have read and agree to the statements I checked.',
    auto: ACK,
  },
  {
    key: 'training-dump-truck',
    type: 'sign',
    section: 'training',
    deck: 'deck-dump-truck',
    doc: 'ack-dump-truck',
    title: 'Dump Truck and Articulated Hauler Safety',
    summary: 'Go through every slide, then sign.',
    statement: 'I have completed this training, and I have read and agree to the statements I checked.',
    auto: ACK,
  },
  ...TRAINING_COURSES.map(
    (c): TextItem => ({
      key: `course-${c.slug}`,
      type: 'text',
      section: 'courses',
      version: '2026-12-28',
      title: c.title,
      summary: c.summary,
      body: [],
      modules: c.modules,
      quiz: c.quiz,
      passMin: c.passMin,
      statement: `I completed the CRS ${c.title} course. I will follow these practices on every CRS assignment, and I will ask my supervisor before performing any task I do not fully understand.`,
    }),
  ),
]

export const getItem = (key: string) => ITEMS.find((i) => i.key === key)

export const LIBRARY: LibraryDoc[] = ITEMS.flatMap((i) => {
  if (i.type !== 'sign' || i.personal) return []
  return i.deck
    ? [
        { key: i.deck, title: `${i.title} (slides)` },
        { key: i.doc, title: `${i.title} (acknowledgment)` },
      ]
    : [{ key: i.doc, title: i.title, source: i.source }]
})

export const PERSONAL_KEYS = ITEMS.filter((i) => i.type === 'sign' && i.personal).map((i) => i.key)
