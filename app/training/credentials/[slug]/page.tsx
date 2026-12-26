import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EXAMS, PRACTICE_GOAL, getExam, toPublicQuestions } from '@/lib/exams'
import { getExamAccess } from '@/lib/exam-access'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ExamGate } from '@/components/exams/exam-gate'
import { ExamRunner } from '@/components/exams/exam-runner'
import { ExamProtection } from '@/components/exams/exam-protection'
import { DomainHistory } from '@/components/exams/domain-history'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const exam = getExam((await params).slug)
  return {
    title: exam ? `${exam.code} Practice Exam` : 'Practice Exam',
    robots: { index: false, follow: false, nocache: true },
  }
}

export default async function ExamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const exam = getExam(slug)
  if (!exam) notFound()
  const access = await getExamAccess()

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pb-16 pt-28 lg:pt-32">
        <div className="flex flex-col gap-2">
          <Link
            href="/training/credentials"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            Training / Credential Certification
          </Link>
          <span className="font-mono text-xs tracking-[0.3em] text-gold">{exam.code} PRACTICE EXAM</span>
          <h1 className="font-serif text-3xl font-bold text-foreground text-balance md:text-4xl">{exam.name}</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {exam.questions.length} questions. Pick one answer for each, then submit for your grade. Your answers are
            kept on this device until you submit.
          </p>
        </div>

        {access.status === 'ok' && (
          <DomainHistory userId={access.userId} slug={exam.slug} domains={exam.domains} practiceGoal={PRACTICE_GOAL} />
        )}

        {access.status === 'ok' ? (
          <ExamProtection email={access.email}>
            <ExamRunner
              slug={exam.slug}
              storageKey={`crs-exam:${access.userId}:${exam.slug}`}
              questions={toPublicQuestions(exam)}
              domains={exam.domains}
              practiceGoal={PRACTICE_GOAL}
              publishedPassMark={exam.publishedPassMark}
            />
          </ExamProtection>
        ) : (
          <ExamGate access={access} next={`/training/credentials/${exam.slug}`} />
        )}
      </main>
      <Footer />
    </>
  )
}
