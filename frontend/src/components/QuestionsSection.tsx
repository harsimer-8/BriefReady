import { ArrowUpRight } from 'lucide-react';
import type { ClarificationQuestion } from '../types';

interface QuestionsSectionProps {
  questions: ClarificationQuestion[];
  onJumpToRequirement: (requirementId: string) => void;
  heading?: string;
}

const FACTOR_LABELS: Array<{
  key: keyof ClarificationQuestion['factors'];
  label: string;
}> = [
  { key: 'functional', label: 'Functional' },
  { key: 'cost', label: 'Cost' },
  { key: 'dependency', label: 'Dependency' },
  { key: 'rework', label: 'Rework' },
];

export function QuestionsSection({
  questions,
  onJumpToRequirement,
  heading = 'Clarification Questions',
}: QuestionsSectionProps) {
  return (
    <section
      id="questions"
      aria-labelledby="questions-heading"
      className="page-enter scroll-mt-28 space-y-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between section-head">
        <div className="space-y-2">
          <p className="eyebrow">
            Client Discovery
          </p>
          <h2
            id="questions-heading"
            className="section-title"
          >
            {heading}
          </h2>
          <p className="section-lede">
            Displayed in the exact order received. Priority scores represent the team&apos;s weighted heuristic.
          </p>
        </div>
        <p className="font-mono text-xs tabular-nums text-charcoal-muted whitespace-nowrap shrink-0">
          {questions.length} {questions.length === 1 ? 'question' : 'questions'}
        </p>
      </div>

      <div className="card overflow-hidden">
        {questions.length === 0 ? (
          <p className="px-5 py-6 text-sm text-charcoal-muted">
            No clarification questions were returned for this request.
          </p>
        ) : (
          <ol className="divide-y divide-beige">
            {questions.map((question, index) => {
              const clampedScore = Math.max(0, Math.min(5, question.priority_score));
              const scorePercent = (clampedScore / 5) * 100;

              return (
                <li
                  key={question.id}
                  className="px-5 py-7 transition-colors hover:bg-paper sm:px-8"
                >
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start">
                    <div className="min-w-0 space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="font-display text-3xl italic tabular-nums leading-none text-rose-muted shrink-0 w-7 sm:w-10">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 space-y-3">
                          <h3 className="font-display text-xl font-medium leading-snug text-forest sm:text-[1.4rem]">
                            {question.text}
                          </h3>
                          <p className="text-sm leading-relaxed text-charcoal-muted max-w-[68ch]">
                            <span className="font-medium text-charcoal">
                              Reason:{' '}
                            </span>
                            {question.reason}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-charcoal-muted">
                            <span className="font-mono tabular-nums">
                              {question.id}
                            </span>
                            {question.requirement_id && (
                              <>
                                <span
                                  aria-hidden="true"
                                  className="text-charcoal-muted/40"
                                >
                                  ·
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onJumpToRequirement(question.requirement_id!)
                                  }
                                  className="inline-flex items-center gap-1 font-medium text-forest underline decoration-blush decoration-2 underline-offset-4 transition-colors hover:text-blush-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest cursor-pointer"
                                >
                                  <span>
                                    Linked requirement: {question.requirement_id}
                                  </span>
                                  <ArrowUpRight
                                    className="h-3.5 w-3.5 text-rose-muted"
                                    aria-hidden="true"
                                  />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5 lg:border-l lg:border-beige lg:pl-5">
                      <div className="space-y-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-charcoal-muted">
                            Priority score
                          </span>
                          <span className="font-mono text-sm font-semibold tabular-nums text-forest">
                            {Number.isInteger(question.priority_score)
                              ? question.priority_score
                              : question.priority_score.toFixed(1)}{' '}
                            <span className="text-xs font-normal text-charcoal-muted">
                              / 5
                            </span>
                          </span>
                        </div>
                        <div
                          className="h-1.5 w-full overflow-hidden rounded-full bg-beige"
                          role="progressbar"
                          aria-valuenow={clampedScore}
                          aria-valuemin={0}
                          aria-valuemax={5}
                          aria-label={`Priority score ${question.priority_score} out of 5`}
                        >
                          <div
                            className="bar-fill h-full rounded-full bg-forest"
                            style={{ width: `${scorePercent}%` }}
                          />
                        </div>
                        <p className="text-xs text-charcoal-muted">
                          team&apos;s weighted heuristic
                        </p>
                      </div>

                      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-ivory-deep">
                        {FACTOR_LABELS.map(({ key, label }) => (
                          <div
                            key={key}
                            className="flex items-baseline justify-between gap-2 text-xs"
                          >
                            <dt className="text-charcoal-muted">{label}</dt>
                            <dd className="font-mono font-semibold tabular-nums text-forest">
                              {question.factors[key]}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
