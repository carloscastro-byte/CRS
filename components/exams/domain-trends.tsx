import Link from "next/link";

type DomainScore = { d: number; correct: number; total: number };

export type TrendAttempt = {
  exam: string;
  fullExam: boolean;
  domainScores: DomainScore[];
  createdAt: Date;
};

type ExamInfo = { slug: string; code: string; domains: Record<number, string> };

type Props = {
  exams: ExamInfo[];
  attempts: TrendAttempt[];
  practiceGoal: number;
};

const RECENT = 8;
const pct = (c: number, t: number) => Math.round((c / t) * 100);

export function DomainTrends({ exams, attempts, practiceGoal }: Props) {
  const groups = exams
    .map((exam) => {
      const recent = attempts
        .filter((a) => a.exam === exam.slug && a.fullExam)
        .slice(0, RECENT)
        .reverse();
      const rows = Object.entries(exam.domains).map(([key, name]) => {
        const d = Number(key);
        const series = recent
          .map((a) => a.domainScores.find((s) => s.d === d))
          .filter((s): s is DomainScore => !!s && s.total > 0)
          .map((s) => pct(s.correct, s.total));
        const latest = series.at(-1) ?? null;
        const previous = series.length > 1 ? series[series.length - 2] : null;
        return {
          d,
          name,
          series,
          latest,
          delta:
            latest !== null && previous !== null ? latest - previous : null,
        };
      });
      return { exam, count: recent.length, rows };
    })
    .filter((g) => g.count > 0);

  return (
    <section
      aria-labelledby="domain-trends-heading"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1">
        <h2
          id="domain-trends-heading"
          className="font-serif text-2xl font-bold text-foreground"
        >
          Domain trends
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {groups.length
            ? `Each bar is one full attempt, oldest to newest (up to your last ${RECENT}). The change compares your latest attempt with the one before it.`
            : "Finish a full practice exam to start tracking how each domain moves over time."}
        </p>
      </div>

      {groups.map(({ exam, count, rows }) => (
        <div
          key={exam.slug}
          className="flex flex-col gap-3 border border-border bg-card p-5"
        >
          <div className="flex items-baseline justify-between gap-3">
            <Link
              href={`/training/credentials/${exam.slug}`}
              className="font-mono text-lg font-bold tracking-wider text-gold underline-offset-4 hover:underline"
            >
              {exam.code}
            </Link>
            <span className="text-xs text-muted-foreground">
              {count} attempt{count === 1 ? "" : "s"}
            </span>
          </div>
          <ul className="flex flex-col">
            {rows.map((r) => {
              const weak = r.latest !== null && r.latest < practiceGoal;
              return (
                <li
                  key={r.d}
                  className="flex flex-col gap-2 border-t border-border py-3 sm:flex-row sm:items-center sm:gap-4"
                >
                  <span className="flex-1 text-sm text-foreground">
                    <span className="font-mono text-gold">{r.d}.</span> {r.name}
                  </span>
                  <div className="flex items-center gap-4">
                    <div
                      className="relative flex h-8 w-40 items-end gap-1"
                      role="img"
                      aria-label={
                        r.series.length
                          ? `Domain ${r.d} scores, oldest to newest: ${r.series.join("%, ")}%`
                          : `No scores yet for domain ${r.d}`
                      }
                    >
                      {r.series.map((v, i) => (
                        <div
                          key={i}
                          aria-hidden="true"
                          className={`flex-1 ${v >= practiceGoal ? "bg-success" : "bg-accent"} ${i === r.series.length - 1 ? "" : "opacity-50"}`}
                          style={{ height: `${Math.max(v, 4)}%` }}
                        />
                      ))}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 h-px bg-foreground/60"
                        style={{ bottom: `${practiceGoal}%` }}
                      />
                    </div>
                    <span
                      className={`w-10 text-right font-mono text-sm ${weak ? "text-accent" : "text-success"}`}
                    >
                      {r.latest === null ? "—" : `${r.latest}%`}
                    </span>
                    <span
                      className={`w-12 text-right font-mono text-xs ${
                        r.delta === null || r.delta === 0
                          ? "text-muted-foreground"
                          : r.delta > 0
                            ? "text-success"
                            : "text-accent"
                      }`}
                    >
                      {r.delta === null
                        ? "—"
                        : r.delta > 0
                          ? `+${r.delta}`
                          : r.delta === 0
                            ? "0"
                            : `\u2212${-r.delta}`}
                      <span className="sr-only">
                        {" "}
                        points since previous attempt
                      </span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {groups.length > 0 && (
        <p className="text-xs text-muted-foreground">
          The horizontal line marks the {practiceGoal}% practice goal.
          Missed-question retakes are not included.
        </p>
      )}
    </section>
  );
}
