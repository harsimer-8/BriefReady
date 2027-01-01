import type { ReactNode } from 'react';
import { CheckCircle2, CircleSlash, HelpCircle } from 'lucide-react';
import type { Requirement, RequirementStatus } from '../types';
import { defaultDecision, type Decision, type Decisions } from '../projects';

export type RequirementFilter = 'all' | RequirementStatus;

interface RequirementsSectionProps {
  requirements: Requirement[];
  activeFilter: RequirementFilter;
  onFilterChange: (filter: RequirementFilter) => void;
  highlightedId: string | null;
  decisions: Decisions;
  onDecide: (requirementId: string, decision: Decision) => void;
  heading?: string;
  subHeader?: ReactNode;
}

const GROUP_META: Record<
  RequirementStatus,
  {
    label: string;
    statusTag: string;
    description: string;
    containerClass: string;
    headerClass: string;
    dividerClass: string;
    labelColor: string;
    iconColor: string;
    markerClass: string;
    rowMarker: string;
    icon: typeof CheckCircle2;
    emptyText: string;
  }
> = {
  confirmed: {
    label: 'Confirmed',
    statusTag: 'Confirmed',
    description: 'Explicitly requested with clear supporting evidence.',
    containerClass: 'border border-sage/70 bg-card',
    headerClass: 'bg-sage-soft border-b border-sage-line',
    dividerClass: 'divide-y divide-sage-hairline',
    labelColor: 'text-forest',
    iconColor: 'text-sage-ink',
    markerClass: 'border-sage/60 bg-sage-soft text-forest',
    rowMarker: '✓',
    icon: CheckCircle2,
    emptyText: 'No confirmed requirements were identified in this request.',
  },
  unclear: {
    label: 'Unclear',
    statusTag: 'Unclear — Needs detail',
    description: 'Mentioned in the request but needs scope or detail clarification.',
    containerClass: 'border border-dashed border-amber-warm bg-card',
    headerClass: 'bg-amber-soft border-b border-dashed border-amber-line',
    dividerClass: 'divide-y divide-dashed divide-amber-hairline',
    labelColor: 'text-amber-ink',
    iconColor: 'text-amber-deep',
    markerClass: 'border-amber-warm/70 bg-amber-soft text-amber-ink',
    rowMarker: '?',
    icon: HelpCircle,
    emptyText: 'No unclear requirements were flagged.',
  },
  missing: {
    label: 'Missing',
    statusTag: 'Missing — Action needed',
    description: 'Essential context or decisions absent from the initial request.',
    containerClass: 'border border-rose-muted bg-card',
    headerClass: 'bg-rose-soft pattern-missing-hatch border-b border-rose-border',
    dividerClass: 'divide-y divide-rose-line',
    labelColor: 'text-rose-ink',
    iconColor: 'text-rose-deep',
    markerClass: 'border-rose-muted/80 bg-rose-soft text-rose-ink',
    rowMarker: '⊘',
    icon: CircleSlash,
    emptyText: 'No missing requirements were flagged.',
  },
};

const GROUP_ORDER: RequirementStatus[] = ['confirmed', 'unclear', 'missing'];

export function RequirementsSection({
  requirements,
  activeFilter,
  onFilterChange,
  highlightedId,
  decisions,
  onDecide,
  heading = 'Requirements',
  subHeader,
}: RequirementsSectionProps) {
  const counts: Record<RequirementFilter, number> = {
    all: requirements.length,
    confirmed: requirements.filter((r) => r.status === 'confirmed').length,
    unclear: requirements.filter((r) => r.status === 'unclear').length,
    missing: requirements.filter((r) => r.status === 'missing').length,
  };

  const visibleGroups =
    activeFilter === 'all' ? GROUP_ORDER : [activeFilter];

  return (
    <section
      id="requirements"
      aria-labelledby="requirements-heading"
      className="page-enter scroll-mt-28 space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between section-head">
        <div className="space-y-2">
          <p className="eyebrow">
            Scope Analysis
          </p>
          <h2
            id="requirements-heading"
            className="section-title"
          >
            {heading}
          </h2>
          <p className="section-lede max-w-[60ch]">
            Grouped by status using distinct icons, borders, and labels — solid sage for Confirmed, dashed amber for Unclear, hatched dusty rose for Missing.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter requirements by status"
          className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full border border-beige bg-card p-1 self-start sm:self-auto"
        >
          {(['all', 'confirmed', 'unclear', 'missing'] as const).map((tab) => {
            const isActive = activeFilter === tab;
            const label = tab === 'all' ? 'All' : GROUP_META[tab].label;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFilterChange(tab)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                  isActive
                    ? 'bg-forest text-card'
                    : 'text-charcoal-muted hover:text-forest hover:bg-ivory'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    isActive ? 'text-blush' : 'text-charcoal-muted'
                  }`}
                >
                  {counts[tab]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {subHeader}

      <div key={activeFilter} className="page-enter space-y-8">
        {visibleGroups.map((status) => {
          const meta = GROUP_META[status];
          const Icon = meta.icon;
          const items = requirements.filter((req) => req.status === status);

          return (
            <div
              key={status}
              className={`overflow-hidden rounded-card shadow-card ${meta.containerClass}`}
            >
              <div
                className={`flex flex-col gap-1 px-5 py-3.5 sm:px-7 sm:flex-row sm:items-center sm:justify-between ${meta.headerClass}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${meta.iconColor}`}
                    aria-hidden="true"
                  />
                  <h3 className={`font-sans text-sm font-semibold ${meta.labelColor}`}>
                    {meta.statusTag}
                  </h3>
                  <span aria-hidden="true" className="text-charcoal-muted/40">
                    ·
                  </span>
                  <span className="font-mono text-xs tabular-nums text-charcoal-muted">
                    {items.length} {items.length === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <p className="text-xs text-charcoal-muted">{meta.description}</p>
              </div>

              {items.length === 0 ? (
                <p className="px-5 py-4 text-sm text-charcoal-muted">
                  {meta.emptyText}
                </p>
              ) : (
                <ul className={meta.dividerClass}>
                  {items.map((req) => {
                    const isHighlighted = highlightedId === req.id;
                    return (
                      <li
                        key={req.id}
                        id={`req-${req.id}`}
                        className={`scroll-mt-28 px-5 py-6 sm:px-7 transition-colors duration-200 ${
                          isHighlighted ? 'bg-blush-soft/60' : 'hover:bg-paper'
                        }`}
                      >
                        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                          <div className="min-w-0 flex-1 space-y-2.5">
                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                              <span
                                aria-hidden="true"
                                className={`inline-flex h-5 w-5 items-center justify-center rounded-sm border font-mono text-[11px] font-semibold shrink-0 ${meta.markerClass}`}
                              >
                                {meta.rowMarker}
                              </span>
                              <h4 className="font-display text-xl font-semibold text-forest">
                                {req.name}
                              </h4>
                              <span
                                aria-hidden="true"
                                className="text-charcoal-muted/40 text-xs"
                              >
                                ·
                              </span>
                              <span className="font-mono text-xs tabular-nums text-charcoal-muted">
                                {req.id}
                              </span>
                            </div>

                            {req.evidence ? (
                              <p className="text-sm leading-relaxed text-charcoal-muted pl-7">
                                <span className="font-medium text-charcoal">
                                  Source phrase:{' '}
                                </span>
                                <span className="inline-block rounded-md bg-blush-soft px-2 py-0.5 font-display italic text-forest">
                                  “{req.evidence}”
                                </span>
                              </p>
                            ) : (
                              <p className="text-sm text-charcoal-muted pl-7">
                                <span className="font-medium text-charcoal">
                                  Source phrase:{' '}
                                </span>
                                Not stated in the client request.
                              </p>
                            )}

                            {req.note && (
                              <p className="text-sm leading-relaxed text-charcoal-muted max-w-[70ch] pl-7">
                                <span className="font-medium text-charcoal">
                                  Note:{' '}
                                </span>
                                {req.note}
                              </p>
                            )}
                          </div>

                          <div className="shrink-0 pl-7 md:pl-0 md:text-right space-y-2">
                            <label className="block text-left md:text-right">
                              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-charcoal-muted">Board decision</span>
                              <select
                                aria-label={`Decision for ${req.name}`}
                                value={decisions[req.id] ?? defaultDecision(req.status)}
                                onChange={(event) => onDecide(req.id, event.target.value as Decision)}
                                className="field w-full min-w-36 px-2.5 py-1.5 text-xs font-semibold"
                              >
                                <option value="proposed">Proposed</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                              </select>
                            </label>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${meta.markerClass}`}
                            >
                              <Icon
                                className={`h-3.5 w-3.5 ${meta.iconColor}`}
                                aria-hidden="true"
                              />
                              {meta.label}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
