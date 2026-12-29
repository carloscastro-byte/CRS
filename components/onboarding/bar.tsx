export function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="h-1.5 w-full bg-secondary">
      <div className="h-full bg-gold transition-[width]" style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }} />
    </div>
  )
}
