import type { Requirement } from '../types';

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ClarityScore({ requirements }: { requirements: Requirement[] }) {
  const total = requirements.length;
  const count = (status: Requirement['status']) =>
    requirements.filter((r) => r.status === status).length;
  const confirmed = count('confirmed');
  const score = total === 0 ? 0 : Math.round((confirmed / total) * 100);

  return (
    <section
      aria-label="Project clarity score"
      className="card grid grid-cols-1 items-center gap-6 p-4 sm:p-6 sm:grid-cols-[auto_1fr] sm:gap-10 sm:px-10 sm:py-8"
    >
      <div
        className="relative mx-auto h-36 w-36"
        role="img"
        aria-label={`Project clarity ${score} percent`}
      >
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="8" className="stroke-beige" />
          {score > 0 && (
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="8"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - score / 100)}
              className="ring-fill stroke-forest"
              style={{ ['--ring-length' as string]: CIRCUMFERENCE }}
            />
          )}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-display text-4xl font-medium tabular-nums text-forest">
          {score}%
        </span>
      </div>

      <div className="min-w-0 space-y-4 text-center sm:text-left">
        <div className="space-y-1">
          <p className="eyebrow">Project clarity</p>
          <p className="font-display text-2xl text-forest">
            {confirmed} of {total} requirements confirmed
          </p>
        </div>
        <dl className="flex justify-center divide-x divide-beige sm:justify-start">
          {(
            [
              ['Confirmed', confirmed, 'text-sage'],
              ['Unclear', count('unclear'), 'text-amber-warm'],
              ['Missing', count('missing'), 'text-rose-muted'],
            ] as const
          ).map(([label, value, color]) => (
            <div key={label} className="px-2.5 first:pl-0 last:pr-0 sm:px-5">
              <dd className={`font-display text-3xl tabular-nums ${color}`}>{value}</dd>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-charcoal-muted">
                {label}
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
