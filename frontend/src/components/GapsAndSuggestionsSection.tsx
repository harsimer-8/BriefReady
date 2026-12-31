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
        <div className="flex flex-col card-hover overflow-hidden rounded-card shadow-card border border-dashed border-[#B88A44] bg-[#FFFFFF]">
          <div className="flex items-baseline justify-between gap-2 border-b border-dashed border-[#D8BE8F] bg-[#F9F2E4] px-5 py-3.5">
            <h3 className="font-display text-xl font-semibold text-[#5C4014]">
              Ambiguities
            </h3>
            <span className="font-mono text-xs tabular-nums text-[#5C4014]">
              {ambiguities.length}
            </span>
          </div>
          <div className="flex-1 px-5 py-4">
            {ambiguities.length === 0 ? (
              <p className="text-sm text-[#565B52]">
                No ambiguities were identified in this request.
              </p>
            ) : (
              <ul className="divide-y divide-dashed divide-[#E8DED2]">
                {ambiguities.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="py-3.5 first:pt-0 last:pb-0 text-sm leading-relaxed text-[#242923]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-col card-hover overflow-hidden rounded-card shadow-card border border-[#B86A77] bg-[#FFFFFF]">
          <div className="flex items-baseline justify-between gap-2 border-b border-[#E5C5CC] bg-[#FAECEF] pattern-missing-hatch px-5 py-3.5">
            <h3 className="font-display text-xl font-semibold text-[#5B232D]">
              Missing Information
            </h3>
            <span className="font-mono text-xs tabular-nums text-[#5B232D]">
              {missingInformation.length}
            </span>
          </div>
          <div className="flex-1 px-5 py-4">
            {missingInformation.length === 0 ? (
              <p className="text-sm text-[#565B52]">
                No missing information items were flagged.
              </p>
            ) : (
              <ul className="divide-y divide-[#F0DDE1]">
                {missingInformation.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="py-3.5 first:pt-0 last:pb-0 text-sm leading-relaxed text-[#242923]"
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
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-[#E8DED2] pb-3">
          <div className="flex items-center gap-2">
            <Lightbulb
              className="h-4 w-4 shrink-0 text-[#B86A77]"
              aria-hidden="true"
            />
            <h3 className="font-display text-xl font-semibold text-[#123B30]">
              Optional Suggestions
            </h3>
            <span aria-hidden="true" className="text-[#565B52]/40">
              ·
            </span>
            <span className="font-mono text-xs tabular-nums text-[#565B52]">
              {suggestions.length}
            </span>
          </div>
          <p className="text-xs italic text-[#7A323F]">
            Advisory ideas only — not client-confirmed requirements
          </p>
        </div>

        <div className="pt-3.5">
          {suggestions.length === 0 ? (
            <p className="text-sm text-[#565B52]">
              No optional suggestions were returned for this request.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-x-8 gap-y-2.5 md:grid-cols-2">
              {suggestions.map((item, idx) => (
                <li
                  key={`${idx}-${item}`}
                  className="text-sm leading-relaxed text-[#242923] flex items-start gap-3"
                >
                  <span
                    className="font-display text-sm italic font-semibold tabular-nums text-[#B86A77] mt-0.5 shrink-0"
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
