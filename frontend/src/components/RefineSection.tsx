import type { ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Clock,
  PencilLine,
  Plus,
  PlusCircle,
} from 'lucide-react';
import type { ChangeType, RefinementChange } from '../types';

interface RefinementChangesSectionProps {
  changes: RefinementChange[];
  appliedChangeIds: string[];
  onApplyChangeToDeliverables: (change: RefinementChange) => void;
  onJumpToRequirement?: (requirementId: string) => void;
  subHeader?: ReactNode;
}

const CHANGE_META: Record<
  ChangeType,
  {
    label: string;
    containerClass: string;
    headerClass: string;
    markerClass: string;
    marker: string;
    icon: typeof PlusCircle;
  }
> = {
  new: {
    label: 'New requirement',
    containerClass: 'bg-sage-soft border border-sage/70',
    headerClass: 'text-forest',
    markerClass: 'border-sage/60 bg-card text-forest',
    marker: '+',
    icon: PlusCircle,
  },
  modified: {
    label: 'Modified',
    containerClass: 'bg-amber-soft border border-dashed border-amber-warm',
    headerClass: 'text-amber-ink',
    markerClass: 'border-amber-warm/70 bg-card text-amber-ink',
    marker: 'Δ',
    icon: PencilLine,
  },
  pending: {
    label: 'Pending',
    containerClass: 'bg-taupe-soft border border-dashed border-taupe',
    headerClass: 'text-charcoal-muted',
    markerClass: 'border-taupe bg-card text-charcoal-muted',
    marker: '…',
    icon: Clock,
  },
  conflicting: {
    label: 'Conflicting — Review',
    containerClass: 'bg-rose-soft pattern-missing-hatch border border-rose-muted',
    headerClass: 'text-rose-ink',
    markerClass: 'border-rose-muted bg-card text-rose-ink',
    marker: '!',
    icon: AlertTriangle,
  },
};

export function RefinementChangesSection({
  changes,
  appliedChangeIds,
  onApplyChangeToDeliverables,
  onJumpToRequirement,
  subHeader,
}: RefinementChangesSectionProps) {
  return (
    <section
      id="changes"
      aria-labelledby="changes-heading"
      className="page-enter scroll-mt-28 space-y-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between section-head">
        <div className="space-y-2">
          <p className="eyebrow">
            Revision Comparison
          </p>
          <h2
            id="changes-heading"
            className="section-title"
          >
            Detected Changes
          </h2>
          <p className="section-lede">
            Compared your old brief with the new meeting notes using distinct icons, borders, and labels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-charcoal-muted">
          {(['new', 'modified', 'pending', 'conflicting'] as const).map(
            (type) => {
              const count = changes.filter((c) => c.type === type).length;
              if (count === 0) return null;
              return (
                <span key={type} className="tabular-nums whitespace-nowrap">
                  <span className="font-semibold text-forest">
                    {CHANGE_META[type].label}:
                  </span>{' '}
                  <span className="font-mono">{count}</span>
                </span>
              );
            }
          )}
        </div>
      </div>

      {subHeader}

      {changes.length === 0 ? (
        <div className="card px-7 py-10 text-sm text-charcoal-muted">
          No changes were detected between the previous brief and these meeting notes.
        </div>
      ) : (
        <ul className="space-y-4">
          {changes.map((change) => {
            const meta = CHANGE_META[change.type] || CHANGE_META.pending;
            const Icon = meta.icon;
            const isApplied = appliedChangeIds.includes(change.id);
            // The backend already adds confirmed new items to deliverables.
            const canAddToBrief = change.type === 'modified';

            return (
              <li
                key={change.id}
                className={`card-hover rounded-card px-5 py-5 sm:px-7 space-y-4 ${meta.containerClass}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-sm border font-mono text-[11px] font-semibold ${meta.markerClass}`}
                    >
                      {meta.marker}
                    </span>
                    <Icon
                      className={`h-4 w-4 shrink-0 ${meta.headerClass}`}
                      aria-hidden="true"
                    />
                    <span className={`font-semibold ${meta.headerClass}`}>
                      {meta.label}
                    </span>
                    <span aria-hidden="true" className="text-charcoal-muted/40">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-charcoal-muted">
                      {change.id}
                    </span>
                    {change.requirement_id && (
                      <>
                        <span aria-hidden="true" className="text-charcoal-muted/40">
                          ·
                        </span>
                        {onJumpToRequirement ? (
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToRequirement(change.requirement_id!)
                            }
                            className="inline-flex items-center gap-1 font-mono tabular-nums text-forest underline decoration-blush decoration-2 underline-offset-4 hover:text-blush-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest cursor-pointer"
                          >
                            <span>Ref: {change.requirement_id}</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 text-rose-muted"
                              aria-hidden="true"
                            />
                          </button>
                        ) : (
                          <span className="font-mono tabular-nums text-charcoal">
                            Ref: {change.requirement_id}
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  {canAddToBrief && (
                    <button
                      type="button"
                      disabled={isApplied}
                      onClick={() => onApplyChangeToDeliverables(change)}
                      className="btn btn-sm border-forest bg-card text-forest hover:bg-forest hover:text-card disabled:cursor-default disabled:border-sage disabled:opacity-85 disabled:hover:bg-card disabled:hover:text-forest"
                    >
                      {isApplied ? (
                        <>
                          <Check className="confirm h-3.5 w-3.5 text-sage-ink" aria-hidden="true" />
                          Added to deliverables
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add to deliverables
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {change.before !== null && (
                    <div className="space-y-1">
                      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-charcoal-muted">
                        Before
                      </p>
                      <p className="text-sm leading-relaxed text-charcoal-muted line-through decoration-charcoal-muted/50">
                        {change.before}
                      </p>
                    </div>
                  )}
                  <div
                    className={`space-y-1 ${
                      change.before === null ? 'md:col-span-2' : ''
                    }`}
                  >
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-charcoal-muted">
                      After
                    </p>
                    <p className="font-display text-lg leading-relaxed text-charcoal">
                      {change.after}
                    </p>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-charcoal-muted pt-1">
                  <span className="font-semibold text-charcoal">
                    Evidence:{' '}
                  </span>
                  <span className="italic">“{change.evidence}”</span>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
