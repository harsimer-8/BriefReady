import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  FileJson,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { ProjectBrief } from '../types';

interface EditableBriefSectionProps {
  brief: ProjectBrief;
  heading?: string;
  description?: string;
  isModified: boolean;
  onUpdateBrief: (updated: ProjectBrief) => void;
  onResetBrief: () => void;
  onCopyMarkdown: () => void;
  onDownloadMarkdown: () => void;
  onDownloadJson?: () => void;
  onSendToRefine?: () => void;
  copied: boolean;
}

export function EditableBriefSection({
  brief,
  heading = 'Editable Brief',
  description = 'Edit the title, summary, and deliverables directly. Export as Markdown or JSON when ready.',
  isModified,
  onUpdateBrief,
  onResetBrief,
  onCopyMarkdown,
  onDownloadMarkdown,
  onDownloadJson,
  onSendToRefine,
  copied,
}: EditableBriefSectionProps) {
  const [newDeliverable, setNewDeliverable] = useState('');

  function handleTitleChange(value: string) {
    onUpdateBrief({
      title: value,
      summary: brief.summary,
      deliverables: brief.deliverables,
    });
  }

  function handleSummaryChange(value: string) {
    onUpdateBrief({
      title: brief.title,
      summary: value,
      deliverables: brief.deliverables,
    });
  }

  function handleDeliverableChange(index: number, value: string) {
    const nextDeliverables = brief.deliverables.map((item, i) =>
      i === index ? value : item
    );
    onUpdateBrief({
      title: brief.title,
      summary: brief.summary,
      deliverables: nextDeliverables,
    });
  }

  function handleRemoveDeliverable(index: number) {
    const nextDeliverables = brief.deliverables.filter((_, i) => i !== index);
    onUpdateBrief({
      title: brief.title,
      summary: brief.summary,
      deliverables: nextDeliverables,
    });
  }

  function handleAddDeliverable(event: FormEvent) {
    event.preventDefault();
    const trimmed = newDeliverable.trim();
    if (!trimmed) return;
    onUpdateBrief({
      title: brief.title,
      summary: brief.summary,
      deliverables: [...brief.deliverables, trimmed],
    });
    setNewDeliverable('');
  }

  return (
    <section
      id="brief"
      aria-labelledby="brief-heading"
      className="page-enter scroll-mt-28 space-y-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between section-head">
        <div className="space-y-2">
          <p className="eyebrow">
            Deliverable Document
          </p>
          <h2
            id="brief-heading"
            className="section-title"
          >
            {heading}
          </h2>
          <p className="section-lede">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isModified && (
            <button
              type="button"
              onClick={onResetBrief}
              className="btn btn-sm btn-secondary"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Revert edits
            </button>
          )}
          {onDownloadJson && (
            <button
              type="button"
              onClick={onDownloadJson}
              className="btn btn-sm btn-secondary"
            >
              <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
              Download .json
            </button>
          )}
          <button
            type="button"
            onClick={onDownloadMarkdown}
            className="btn btn-sm btn-secondary"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download .md
          </button>
          <button
            type="button"
            onClick={onCopyMarkdown}
            className="btn btn-sm btn-primary"
          >
            {copied ? (
              <>
                <Check className="confirm h-3.5 w-3.5 text-blush" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Markdown
              </>
            )}
          </button>
        </div>
      </div>

      <div className="card mx-auto max-w-[1120px] border-t-4 border-t-forest px-5 py-7 sm:px-12 sm:py-12 space-y-8 shadow-lift">
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="brief-title"
              className="text-[11px] font-medium uppercase tracking-[0.12em] text-charcoal-muted"
            >
              Project title
            </label>
            {isModified && (
              <span className="text-xs font-medium text-blush-deep">
                Edited locally
              </span>
            )}
          </div>
          <input
            id="brief-title"
            type="text"
            value={brief.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Untitled project brief"
            className="w-full border-0 border-b border-beige bg-transparent px-0 py-2 font-display text-2xl font-semibold text-forest placeholder:text-charcoal-muted/50 transition-colors focus:border-forest focus:outline-none focus:ring-0 focus:shadow-[0_1px_0_var(--color-forest)] sm:text-3xl"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="brief-summary"
            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-charcoal-muted"
          >
            Summary
          </label>
          <textarea
            id="brief-summary"
            rows={3}
            value={brief.summary}
            onChange={(e) => handleSummaryChange(e.target.value)}
            placeholder="Summarize the scope, objectives, and expected outcome."
            className="field field-sizing-content min-h-24 w-full resize-y px-4 py-3 text-[15px] leading-7"
          />
        </div>

        <div className="space-y-4 border-t border-beige pt-7">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-2xl font-semibold text-forest">
              Deliverables Checklist
            </h3>
            <span className="font-mono text-xs tabular-nums text-charcoal-muted">
              {brief.deliverables.length}{' '}
              {brief.deliverables.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          {brief.deliverables.length === 0 ? (
            <p className="text-sm text-charcoal-muted">
              No deliverables listed yet. Add the first deliverable below.
            </p>
          ) : (
            <ul className="space-y-2">
              {brief.deliverables.map((item, index) => (
                <li key={index} className="flex items-center gap-2.5">
                  <span
                    className="w-6 shrink-0 font-display text-sm italic font-semibold tabular-nums text-rose-muted text-right"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) =>
                      handleDeliverableChange(index, e.target.value)
                    }
                    aria-label={`Deliverable ${index + 1}`}
                    className="field min-w-0 flex-1 px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveDeliverable(index)}
                    aria-label={`Remove deliverable ${index + 1}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-charcoal-muted transition-colors hover:bg-rose-soft hover:text-blush-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form
            onSubmit={handleAddDeliverable}
            className="flex flex-col gap-2 pt-1 sm:flex-row"
          >
            <input
              type="text"
              value={newDeliverable}
              onChange={(e) => setNewDeliverable(e.target.value)}
              placeholder="Add a deliverable (e.g., Menu filtering by allergen)"
              aria-label="New deliverable"
              className="field min-w-0 flex-1 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={!newDeliverable.trim()}
              className="btn btn-secondary border-forest"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add deliverable
            </button>
          </form>
        </div>

        {onSendToRefine && (
          <div className="flex flex-col gap-3 border-t border-beige pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-charcoal-muted">
              Have follow-up meeting notes? Carry this brief into the Existing Project tab to generate an updated brief.
            </p>
            <button
              type="button"
              onClick={onSendToRefine}
              className="btn btn-sm btn-accent self-start sm:self-auto"
            >
              Refine with meeting notes
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
