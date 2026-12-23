type CheckIn = {
  id: number
  site: string | null
  status: string
  createdAt: Date
  title: string
  traineeName: string
}

export function RecentCheckIns({ items }: { items: CheckIn[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">Field check-ins logged from a QR scan will appear here.</p>
  }
  return (
    <ul className="flex flex-col divide-y divide-border border border-border bg-card">
      {items.map((c) => (
        <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm text-foreground">{c.traineeName}</span>
            <span className="truncate text-xs text-muted-foreground">
              {c.title}
              {c.site && ` · ${c.site}`} ·{' '}
              {c.createdAt.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
            </span>
          </div>
          <span
            className={
              c.status === 'cleared'
                ? 'font-mono text-[11px] uppercase tracking-wider text-primary'
                : 'font-mono text-[11px] uppercase tracking-wider text-accent'
            }
          >
            {c.status}
          </span>
        </li>
      ))}
    </ul>
  )
}
