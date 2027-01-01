import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { BriefApiError, getInsights } from '../api';
import type { ApiErrorInfo, BriefAnalysis, InsightsResponse, RefinementChange } from '../types';
import { ErrorBanner } from './ErrorBanner';

interface Props {
  analysis: BriefAnalysis;
  changes: RefinementChange[];
  notes: string | null;
}

const RISK_LABEL = {
  confirmed_scope_change: 'Confirmed scope change',
  potential_scope_expansion: 'Potential scope expansion',
  inferred_risk: 'Inferred risk',
};

/** Read-only analysis: nothing here ever edits the brief. */
export function InsightsSection({ analysis, changes, notes }: Props) {
  const [data, setData] = useState<InsightsResponse | null>(null);
  const [error, setError] = useState<ApiErrorInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const blocked = changes.length > 0 && !notes;

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setData(await getInsights(analysis, changes, notes));
    } catch (err) {
      setError(
        err instanceof BriefApiError
          ? err.info
          : { status: null, title: 'Unexpected error', message: 'Could not load insights.' }
      );
    } finally {
      setLoading(false);
    }
  }

  const group = (title: string, label: string | null, items: { id: string; head: string; lines: string[] }[]) => (
    <section className="card space-y-4 p-5 sm:p-6">
      <div className="space-y-1">
        <h3 className="text-xl font-medium text-forest">{title}</h3>
        {label && <p className="text-xs font-semibold text-amber-ink">{label}</p>}
      </div>
      {items.length === 0 && <p className="text-sm text-charcoal-muted">None returned.</p>}
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.id} className="space-y-1 border-t border-beige pt-3 text-sm leading-relaxed">
            <p className="font-semibold">{item.head}</p>
            {item.lines.map((line) => (
              <p key={line} className="text-charcoal-muted">{line}</p>
            ))}
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <section aria-labelledby="insights-heading" className="mt-10 space-y-4 border-t border-beige pt-8">
      <div className="space-y-2">
        <p className="eyebrow">AI-assisted review</p>
        <h2 id="insights-heading" className="section-title">Impact & Risk Insights</h2>
        <p className="section-lede">Review potential downstream impacts, test scenarios and risks raised by the latest meeting notes. These are suggestions for human review, not approved requirements.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={load} disabled={loading || blocked} className="btn btn-accent">
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {loading ? 'Generating insights...' : 'Generate insights'}
        </button>
        {blocked && (
          <p className="text-sm text-charcoal-muted">Run the refinement again to enable insights.</p>
        )}
      </div>
      {error && <ErrorBanner error={error} onRetry={load} onDismiss={() => setError(null)} />}
      {!data && !loading && !error && (
        <p className="text-sm text-charcoal-muted">Select <strong>Generate insights</strong> to load the three analysis sections below.</p>
      )}
      {data && (
        <div className="space-y-4">
          {data.warnings.map((w) => (
            <p key={w} role="status" className="rounded-card border border-amber-warm bg-amber-soft px-5 py-3 text-sm text-amber-ink">{w}</p>
          ))}
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
            {group('Impacts', 'Potential, needs review', data.impacts.map((i) => ({
              id: i.id,
              head: `${i.affected_component} (${i.level})`,
              lines: [
                i.explanation,
                `Reasoning: ${i.reasoning}`,
                i.evidence ? `Client wording: “${i.evidence}”` : 'AI-inferred',
                `Requirement: ${i.requirement_id}`,
              ],
            })))}
            {group('Stress tests', 'AI-generated, not requirements', data.stress_tests.map((t) => ({
              id: t.id,
              head: `${t.description} (${t.severity})`,
              lines: [
                `What could go wrong: ${t.what_could_go_wrong}`,
                `Clarify or test: ${t.clarify_or_test}`,
                `Requirements: ${t.requirement_ids.join(', ')}`,
              ],
            })))}
            {group('Risks', null, data.risks.map((r) => ({
              id: r.id,
              head: `${r.description} (${r.severity})`,
              lines: [
                RISK_LABEL[r.category],
                r.explanation,
                ...(r.evidence ? [`Client wording: “${r.evidence}”`] : []),
                `Consequence: ${r.consequence}`,
                `Recommended action: ${r.recommended_action}`,
              ],
            })))}
          </div>
        </div>
      )}
    </section>
  );
}
