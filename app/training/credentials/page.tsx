import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ArrowUpRight } from "lucide-react";
import { db } from "@/lib/db";
import { examAttempts } from "@/lib/db/schema";
import { EXAMS, PRACTICE_GOAL } from "@/lib/exams";
import { getExamAccess } from "@/lib/exam-access";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ExamGate } from "@/components/exams/exam-gate";
import { DomainTrends } from "@/components/exams/domain-trends";

export const metadata = {
  title: "Training / Credential Certification",
  description:
    "Practice exams for BCSP safety credentials, for Controlled Risk Services employees.",
};

const pct = (c: number, t: number) => Math.round((c / t) * 100);

export default async function CredentialsPage() {
  const access = await getExamAccess();

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 pb-16 pt-28 lg:pt-32">
        <div className="flex flex-col gap-2">
          <Link
            href="/training"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            Training
          </Link>
          <span className="font-mono text-xs tracking-[0.3em] text-gold">
            CREDENTIAL CERTIFICATION
          </span>
          <h1 className="font-serif text-3xl font-bold text-foreground text-balance md:text-4xl">
            Practice for your BCSP exam
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Pick an exam, answer at your own pace, and submit for a score by
            domain. Each graded attempt is saved to your account. The practice
            goal is {PRACTICE_GOAL}%.
          </p>
        </div>

        {access.status === "ok" ? (
          <ExamCards userId={access.userId} />
        ) : (
          <ExamGate access={access} next="/training/credentials" />
        )}
      </main>
      <Footer />
    </>
  );
}

async function ExamCards({ userId }: { userId: string }) {
  const attempts = await db
    .select({
      exam: examAttempts.exam,
      correct: examAttempts.correct,
      total: examAttempts.total,
      fullExam: examAttempts.fullExam,
      domainScores: examAttempts.domainScores,
      createdAt: examAttempts.createdAt,
    })
    .from(examAttempts)
    .where(eq(examAttempts.userId, userId))
    .orderBy(desc(examAttempts.createdAt))
    .limit(500);

  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {EXAMS.map((exam) => {
          const full = attempts.filter(
            (a) => a.exam === exam.slug && a.fullExam,
          );
          const latest = full[0];
          const best = full.reduce<number | null>(
            (m, a) => Math.max(m ?? 0, pct(a.correct, a.total)),
            null,
          );
          return (
            <li key={exam.slug}>
              <Link
                href={`/training/credentials/${exam.slug}`}
                className="group flex h-full flex-col gap-4 border border-border bg-card p-5 transition-colors hover:border-gold focus-visible:border-gold focus-visible:outline-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-2xl font-bold tracking-wider text-gold">
                      {exam.code}
                    </span>
                    <h2 className="text-sm font-semibold text-foreground text-balance">
                      {exam.name}
                    </h2>
                  </div>
                  <ArrowUpRight
                    className="h-5 w-5 shrink-0 text-muted-foreground transition-colors group-hover:text-gold"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {exam.summary}
                </p>
                <dl className="mt-auto grid grid-cols-3 gap-2 border-t border-border pt-4 text-xs">
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Questions</dt>
                    <dd className="font-mono text-sm text-foreground">
                      {exam.questions.length}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Last score</dt>
                    <dd className="font-mono text-sm text-foreground">
                      {latest ? `${pct(latest.correct, latest.total)}%` : "—"}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Best</dt>
                    <dd
                      className={`font-mono text-sm ${best !== null && best >= PRACTICE_GOAL ? "text-success" : "text-foreground"}`}
                    >
                      {best !== null ? `${best}%` : "—"}
                    </dd>
                  </div>
                </dl>
              </Link>
            </li>
          );
        })}
      </ul>
      <DomainTrends
        exams={EXAMS}
        attempts={attempts}
        practiceGoal={PRACTICE_GOAL}
      />
    </>
  );
}
