'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { db } from '@/lib/db'
import { examAttempts, type DomainScore } from '@/lib/db/schema'
import { getExam, type Letter } from '@/lib/exams'
import { getExamAccess } from '@/lib/exam-access'

const submissionSchema = z.object({
  slug: z.string().min(1).max(20),
  answers: z.record(z.string().regex(/^\d{1,4}$/), z.enum(['A', 'B', 'C', 'D'])),
  subset: z.array(z.number().int().positive()).max(1000).nullable(),
  durationSec: z.number().int().min(0).max(60 * 60 * 24).nullable(),
})

export type GradeResult =
  | {
      ok: true
      correct: number
      total: number
      fullExam: boolean
      domainScores: DomainScore[]
      key: Record<number, { a: Letter; ref: string }>
    }
  | { ok: false; message: string }

export async function submitExam(input: unknown): Promise<GradeResult> {
  const access = await getExamAccess()
  if (access.status !== 'ok') return { ok: false, message: 'Only Controlled Risk Services employees can submit exams.' }

  const parsed = submissionSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: 'That submission could not be read. Please try again.' }
  const { slug, answers, subset, durationSec } = parsed.data

  const exam = getExam(slug)
  if (!exam) return { ok: false, message: 'Unknown exam.' }

  const requested = subset ? new Set(subset) : null
  const graded = requested ? exam.questions.filter((q) => requested.has(q.n)) : exam.questions
  if (graded.length === 0) return { ok: false, message: 'No questions to grade.' }

  const domainScores = Object.keys(exam.domains)
    .map(Number)
    .map((d) => {
      const inDomain = graded.filter((q) => q.d === d)
      return { d, total: inDomain.length, correct: inDomain.filter((q) => answers[q.n] === q.a).length }
    })
    .filter((s) => s.total > 0)

  const correct = graded.filter((q) => answers[q.n] === q.a).length
  const fullExam = graded.length === exam.questions.length

  await db.insert(examAttempts).values({
    userId: access.userId,
    exam: exam.slug,
    correct,
    total: graded.length,
    fullExam,
    domainScores,
    durationSec,
  })

  revalidatePath('/training/credentials')
  revalidatePath(`/training/credentials/${exam.slug}`)

  return {
    ok: true,
    correct,
    total: graded.length,
    fullExam,
    domainScores,
    key: Object.fromEntries(graded.map((q) => [q.n, { a: q.a, ref: q.ref }])),
  }
}
