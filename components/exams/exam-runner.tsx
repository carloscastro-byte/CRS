'use client'

import { useEffect, useMemo, useState, useTransition } from 'react'
import { submitExam, type GradeResult } from '@/app/actions/exams'
import type { Letter, PublicQuestion } from '@/lib/exams'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const LETTERS: Letter[] = ['A', 'B', 'C', 'D']

type Graded = Extract<GradeResult, { ok: true }>
type Draft = { answers: Record<number, Letter>; startedAt: number; subset: number[] | null }

type Props = {
  slug: string
  storageKey: string
  questions: PublicQuestion[]
  domains: Record<number, string>
  practiceGoal: number
  publishedPassMark?: { correct: number; total: number; label: string }
}

function formatDuration(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = String(Math.floor(s / 60) % 60).padStart(2, '0')
  return `${h}:${m}:${String(s % 60).padStart(2, '0')}`
}

export function ExamRunner({ slug, storageKey, questions, domains, practiceGoal, publishedPassMark }: Props) {
  const [answers, setAnswers] = useState<Record<number, Letter>>({})
  const [subset, setSubset] = useState<number[] | null>(null)
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [endedAt, setEndedAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [result, setResult] = useState<Graded | null>(null)
  const [domainFilter, setDomainFilter] = useState(0)
  const [missedOnly, setMissedOnly] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    try {
      const draft = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Draft | null
      if (draft) {
        setAnswers(draft.answers ?? {})
        setSubset(draft.subset ?? null)
        if (draft.startedAt) setStartedAt(draft.startedAt)
      }
    } catch {}
    setLoaded(true)
  }, [storageKey])

  useEffect(() => {
    if (!loaded || result) return
    try {
      localStorage.setItem(storageKey, JSON.stringify({ answers, startedAt, subset } satisfies Draft))
    } catch {}
  }, [answers, startedAt, subset, loaded, result, storageKey])

  useEffect(() => {
    if (endedAt) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [endedAt])

  const pool = useMemo(
    () => (subset ? questions.filter((q) => subset.includes(q.n)) : questions),
    [questions, subset],
  )
  const answeredCount = pool.filter((q) => answers[q.n]).length
  const isMissed = (n: number) => !!result && answers[n] !== result.key[n]?.a

  const visible = pool.filter(
    (q) => (domainFilter === 0 || q.d === domainFilter) && (!missedOnly || isMissed(q.n)),
  )

  const grade = () => {
    setConfirmOpen(false)
    setError(null)
    const finishedAt = Date.now()
    startTransition(async () => {
      const graded = await submitExam({
        slug,
        answers,
        subset,
        durationSec: Math.round((finishedAt - startedAt) / 1000),
      })
      if (!graded.ok) {
        setError(graded.message)
        return
      }
      setResult(graded)
      setEndedAt(finishedAt)
      setMissedOnly(true)
      setDomainFilter(0)
      try {
        localStorage.removeItem(storageKey)
      } catch {}
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }

  const onSubmitClick = () => (answeredCount < pool.length ? setConfirmOpen(true) : grade())

  const restart = (nextSubset: number[] | null) => {
    setAnswers((prev) => {
      if (!nextSubset) return {}
      const kept = { ...prev }
      nextSubset.forEach((n) => delete kept[n])
      return kept
    })
    setSubset(nextSubset)
    setResult(null)
    setEndedAt(null)
    setMissedOnly(false)
    setDomainFilter(0)
    setStartedAt(Date.now())
    window.scrollTo({ top: 0 })
  }

  const elapsed = (endedAt ?? now) - startedAt
  const domainIds = Object.keys(domains).map(Number)

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-[4.25rem] z-30 flex flex-wrap items-center gap-3 border border-border bg-card/95 px-4 py-3 backdrop-blur lg:top-[5.25rem]">
        <span className="font-mono text-sm text-foreground" aria-live="polite">
          {answeredCount} / {pool.length} answered
        </span>
        <div
          className="h-2 min-w-32 flex-1 overflow-hidden bg-muted"
          role="progressbar"
          aria-label="Exam progress"
          aria-valuemin={0}
          aria-valuemax={pool.length}
          aria-valuenow={answeredCount}
        >
          <div className="h-full bg-gold transition-all" style={{ width: `${(answeredCount / pool.length) * 100}%` }} />
        </div>
        <span className="font-mono text-sm text-muted-foreground">
          <span className="sr-only">Time elapsed </span>
          {formatDuration(elapsed)}
        </span>
        {!result && (
          <Button onClick={onSubmitClick} disabled={isPending || !loaded} className="h-10 bg-gold text-gold-foreground hover:bg-gold/90">
            {isPending ? 'Grading...' : 'Submit for grading'}
          </Button>
        )}
      </div>

      {error && (
        <p role="alert" className="border border-accent bg-card px-4 py-3 text-sm text-foreground">
          {error}
        </p>
      )}

      {result && (
        <Results
          result={result}
          domains={domains}
          practiceGoal={practiceGoal}
          publishedPassMark={publishedPassMark}
          elapsed={elapsed}
          isRetake={!!subset}
          onReviewMissed={() => setMissedOnly(true)}
          onShowAll={() => setMissedOnly(false)}
          onRetakeMissed={() => {
            const missed = pool.filter((q) => isMissed(q.n)).map((q) => q.n)
            if (missed.length) restart(missed)
          }}
          onReset={() => restart(null)}
        />
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter questions">
        {[0, ...domainIds].map((d) => (
          <FilterChip key={d} active={domainFilter === d} onClick={() => setDomainFilter(d)} title={d ? domains[d] : undefined}>
            {d ? `Domain ${d}` : 'All domains'}
          </FilterChip>
        ))}
        {result && (
          <>
            <FilterChip active={missedOnly} onClick={() => setMissedOnly(true)}>
              Missed only
            </FilterChip>
            <FilterChip active={!missedOnly} onClick={() => setMissedOnly(false)}>
              All questions
            </FilterChip>
          </>
        )}
      </div>

      <nav aria-label="Question navigator" className="grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] gap-1.5">
        {pool.map((q) => {
          const state = result ? (isMissed(q.n) ? 'missed' : 'correct') : answers[q.n] ? 'answered' : 'open'
          const styles = {
            open: 'border-border bg-card text-muted-foreground',
            answered: 'border-gold bg-secondary text-foreground',
            correct: 'border-success bg-card text-success',
            missed: 'border-accent bg-card text-accent',
          }[state]
          return (
            <a
              key={q.n}
              href={`#q${q.n}`}
              className={`flex h-9 items-center justify-center border font-mono text-xs ${styles}`}
              aria-label={`Question ${q.n}, ${state}`}
            >
              {q.n}
            </a>
          )
        })}
      </nav>

      <ol className="flex flex-col gap-4">
        {visible.map((q) => (
          <QuestionCard
            key={q.n}
            question={q}
            domainName={domains[q.d]}
            selected={answers[q.n]}
            graded={result ? result.key[q.n] : undefined}
            disabled={!!result || isPending}
            onSelect={(k) => setAnswers((prev) => ({ ...prev, [q.n]: k }))}
          />
        ))}
        {visible.length === 0 && <li className="text-sm text-muted-foreground">No questions in this view.</li>}
      </ol>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit now?</AlertDialogTitle>
            <AlertDialogDescription>
              You have {pool.length - answeredCount} unanswered question{pool.length - answeredCount === 1 ? '' : 's'}.
              Unanswered questions count as wrong.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep working</AlertDialogCancel>
            <AlertDialogAction onClick={grade}>Submit and grade</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  title,
  children,
}: {
  active: boolean
  onClick: () => void
  title?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-pressed={active}
      className={`min-h-10 border px-3 text-sm transition-colors ${
        active ? 'border-gold bg-gold text-gold-foreground' : 'border-border bg-card text-foreground hover:border-gold'
      }`}
    >
      {children}
    </button>
  )
}

function QuestionCard({
  question,
  domainName,
  selected,
  graded,
  disabled,
  onSelect,
}: {
  question: PublicQuestion
  domainName: string
  selected?: Letter
  graded?: { a: Letter; ref: string }
  disabled: boolean
  onSelect: (k: Letter) => void
}) {
  const correctText = graded ? question.o[LETTERS.indexOf(graded.a)] : ''
  return (
    <li id={`q${question.n}`} className="scroll-mt-44 border border-border bg-card p-5">
      <fieldset className="flex flex-col gap-3">
        <legend className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">
            Domain {question.d} · {domainName}
          </span>
          <span className="text-base font-medium leading-relaxed text-foreground">
            <span className="mr-2 font-mono text-gold">{question.n}.</span>
            {question.q}
          </span>
        </legend>
        <div className="flex flex-col gap-2 pt-1">
          {question.o.map((text, i) => {
            const k = LETTERS[i]
            const isSelected = selected === k
            let tone = 'border-border hover:border-gold'
            if (graded) {
              if (k === graded.a) tone = 'border-success bg-success/10'
              else if (isSelected) tone = 'border-accent bg-accent/10'
              else tone = 'border-border opacity-70'
            } else if (isSelected) tone = 'border-gold bg-secondary'
            return (
              <label
                key={k}
                className={`flex min-h-11 cursor-pointer items-start gap-3 border px-3 py-2.5 text-sm leading-relaxed text-foreground transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold ${tone} ${disabled ? 'cursor-default' : ''}`}
              >
                <input
                  type="radio"
                  className="sr-only"
                  name={`q-${question.n}`}
                  value={k}
                  checked={isSelected}
                  disabled={disabled}
                  onChange={() => onSelect(k)}
                />
                <span
                  aria-hidden="true"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center border font-mono text-xs ${
                    isSelected && !graded ? 'border-gold bg-gold text-gold-foreground' : 'border-border'
                  }`}
                >
                  {k}
                </span>
                <span className="pt-0.5">{text}</span>
              </label>
            )
          })}
        </div>
        {graded && (
          <p
            className={`border-l-2 px-3 py-2 text-sm leading-relaxed ${
              selected === graded.a ? 'border-success text-foreground' : 'border-accent text-foreground'
            }`}
          >
            {selected === graded.a ? (
              <>Correct. Reference: {graded.ref}</>
            ) : (
              <>
                {selected ? `Your answer: ${selected}. ` : 'Not answered. '}
                Correct answer: <strong>{graded.a}</strong>, {correctText}. Reference: {graded.ref}
              </>
            )}
          </p>
        )}
      </fieldset>
    </li>
  )
}

function Results({
  result,
  domains,
  practiceGoal,
  publishedPassMark,
  elapsed,
  isRetake,
  onReviewMissed,
  onShowAll,
  onRetakeMissed,
  onReset,
}: {
  result: Graded
  domains: Record<number, string>
  practiceGoal: number
  publishedPassMark?: { correct: number; total: number; label: string }
  elapsed: number
  isRetake: boolean
  onReviewMissed: () => void
  onShowAll: () => void
  onRetakeMissed: () => void
  onReset: () => void
}) {
  const percent = Math.round((result.correct / result.total) * 100)
  const passed = percent >= practiceGoal
  const missed = result.total - result.correct
  const needed = publishedPassMark ? Math.ceil((result.total * publishedPassMark.correct) / publishedPassMark.total) : 0
  const margin = result.correct - needed

  return (
    <section aria-labelledby="results-heading" className="flex flex-col gap-4">
      <h2 id="results-heading" className="sr-only">
        Results
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2 border border-border bg-card p-6">
          <span className={`font-serif text-7xl font-bold ${passed ? 'text-success' : 'text-accent'}`}>{percent}%</span>
          <span className={`text-lg font-semibold ${passed ? 'text-success' : 'text-accent'}`}>
            {passed ? 'PASS' : 'FAIL'} · {practiceGoal}% practice goal
          </span>
          <p className="text-sm text-muted-foreground">
            {result.correct} correct, {missed} missed of {result.total}
            {isRetake ? ' (missed-questions retake)' : ''}. Time: {formatDuration(elapsed)}.
          </p>
        </div>
        <div className="flex flex-col gap-4 border border-border bg-card p-6">
          <h3 className="font-serif text-xl font-bold text-foreground">Score by domain</h3>
          <ul className="flex flex-col gap-4">
            {result.domainScores.map((s) => {
              const p = Math.round((s.correct / s.total) * 100)
              const weak = p < practiceGoal
              return (
                <li key={s.d} className="flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-3 text-sm">
                    <span className="text-foreground">
                      {s.d}. {domains[s.d]}
                    </span>
                    <span className={`shrink-0 font-mono text-xs ${weak ? 'text-accent' : 'text-success'}`}>
                      {p}% · {weak ? 'Needs work' : 'Solid'}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden bg-muted">
                    <div className={`h-full ${weak ? 'bg-accent' : 'bg-success'}`} style={{ width: `${p}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {s.correct} of {s.total} correct
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {publishedPassMark && result.fullExam && (
        <div className="flex flex-col gap-3 border border-border bg-card p-6">
          <h3 className="font-serif text-xl font-bold text-foreground">Compared with the published passing score</h3>
          <p className={`font-semibold ${margin >= 0 ? 'text-success' : 'text-accent'}`}>
            {margin >= 0 ? 'At or above' : 'Below'} the last published passing score
          </p>
          <dl className="flex flex-col divide-y divide-border text-sm">
            <Row label="Your score" value={`${result.correct} of ${result.total}`} />
            <Row label={publishedPassMark.label} value={`${publishedPassMark.correct} of ${publishedPassMark.total}`} />
            <Row label="Same standard on this exam" value={`${needed} of ${result.total} correct`} />
            <Row
              label="Your margin"
              value={
                margin === 0
                  ? 'Exactly at the mark'
                  : `${Math.abs(margin)} question${Math.abs(margin) === 1 ? '' : 's'} ${margin > 0 ? 'above' : 'below'}`
              }
            />
          </dl>
          <p className="text-xs leading-relaxed text-muted-foreground">
            This is an estimate, not a prediction. BCSP&apos;s blueprint changed in August 2024, so today&apos;s cut
            score may be different. Aim for {practiceGoal}% or higher.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button onClick={onReviewMissed} className="h-11 bg-gold text-gold-foreground hover:bg-gold/90">
          Review missed questions
        </Button>
        <Button onClick={onShowAll} variant="outline" className="h-11 bg-transparent">
          Show all questions
        </Button>
        <Button onClick={onRetakeMissed} variant="outline" className="h-11 bg-transparent" disabled={missed === 0}>
          Retake missed only
        </Button>
        <Button onClick={onReset} variant="outline" className="h-11 bg-transparent">
          Start over
        </Button>
      </div>
    </section>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="shrink-0 text-right font-mono text-foreground">{value}</dd>
    </div>
  )
}
