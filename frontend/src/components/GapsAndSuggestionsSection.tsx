import { Lightbulb } from 'lucide-react';

interface GapsAndSuggestionsSectionProps {
  ambiguities: string[];
  missingInformation: string[];
  suggestions: string[];
  heading?: string;
}

export function GapsAndSuggestionsSection({
  ambiguities,
  missingInformation,
  suggestions,
  heading = 'Ambiguities, Missing Information & Suggestions',
}: GapsAndSuggestionsSectionProps) {
  return (
    <section
      id="gaps"
      aria-labelledby="gaps-heading"
      className="page-enter scroll-mt-28 space-y-6"
    >
      <div className="space-y-2 section-head">
        <p className="eyebrow">
          Risks &amp; Recommendations
        </p>
        <h2
          id="gaps-heading"
          className="section-title"
        >
          {heading}
        </h2>
        <p className="section-lede">
          Open scope risks from the request, visually separated from optional recommendations for discussion.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 items-stretch">
        <div className="flex flex-col card-hover overflow-hidden rounded-card shadow-card border border-dashed border-amber-warm bg-card">
          <div className="flex items-baseline justify-between gap-2 border-b border-dashed border-amber-line bg-amber-soft px-5 py-3.5">
            <h3 className="font-display text-xl font-semibold text-amber-ink">
              Ambiguities
            </h3>
            <span className="font-mono text-xs tabular-nums text-amber-ink">
              {ambiguities.length}
            </span>
          </div>
          <div className="flex-1 px-5 py-4">
            {ambiguities.length === 0 ? (
              <p className="text-sm text-charcoal-muted">
                No ambiguities were identified in this request.
              </p>
            ) : (
              <ul className="divide-y divide-dashed divide-beige">
                {ambiguities.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="py-3.5 first:pt-0 last:pb-0 text-sm leading-relaxed text-charcoal"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-col card-hover overflow-hidden rounded-card shadow-card border border-rose-muted bg-card">
          <div className="flex items-baseline justify-between gap-2 border-b border-rose-border bg-rose-soft pattern-missing-hatch px-5 py-3.5">
            <h3 className="font-display text-xl font-semibold text-rose-ink">
              Missing Information
            </h3>
            <span className="font-mono text-xs tabular-nums text-rose-ink">
              {missingInformation.length}
            </span>
          </div>
          <div className="flex-1 px-5 py-4">
            {missingInformation.length === 0 ? (
              <p className="text-sm text-charcoal-muted">
                No missing information items were flagged.
              </p>
            ) : (
              <ul className="divide-y divide-rose-line">
                {missingInformation.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="py-3.5 first:pt-0 last:pb-0 text-sm leading-relaxed text-charcoal"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Distinct advisory container so suggestions never resemble confirmed requirements */}
      <div className="rounded-card border border-dashed border-forest/35 bg-card pattern-suggestion-dots px-5 py-5 sm:px-8 sm:py-7">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-beige pb-3">
          <div className="flex items-center gap-2">
            <Lightbulb
              className="h-4 w-4 shrink-0 text-rose-muted"
              aria-hidden="true"
            />
            <h3 className="font-display text-xl font-semibold text-forest">
              Optional Suggestions
            </h3>
            <span aria-hidden="true" className="text-charcoal-muted/40">
              ·
            </span>
            <span className="font-mono text-xs tabular-nums text-charcoal-muted">
              {suggestions.length}
            </span>
          </div>
          <p className="text-xs italic text-blush-deep">
            Advisory ideas only — not client-confirmed requirements
          </p>
        </div>

        <div className="pt-3.5">
          {suggestions.length === 0 ? (
            <p className="text-sm text-charcoal-muted">
              No optional suggestions were returned for this request.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-x-8 gap-y-2.5 md:grid-cols-2">
              {suggestions.map((item, idx) => (
                <li
                  key={`${idx}-${item}`}
                  className="text-sm leading-relaxed text-charcoal flex items-start gap-3"
                >
                  <span
                    className="font-display text-sm italic font-semibold tabular-nums text-rose-muted mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
