import { useState } from 'react';
import { defaultDecision, type Decision, type Decisions } from '../projects';
import type { Requirement, RequirementStatus } from '../types';

const COLUMNS: Array<{ id: Decision; label: string; tone: string }> = [
  { id: 'proposed', label: 'Proposed', tone: 'border-t-beige-line bg-card/60' },
  { id: 'pending', label: 'Pending', tone: 'border-t-amber-warm bg-amber-soft/50' },
  { id: 'approved', label: 'Approved', tone: 'border-t-sage bg-sage-soft/70' },
  { id: 'rejected', label: 'Rejected', tone: 'border-t-rose-muted bg-rose-soft/50' },
];

const STATUS: Record<RequirementStatus, { edge: string; chip: string }> = {
  confirmed: { edge: 'border-l-sage', chip: 'bg-sage-soft text-forest' },
  unclear: { edge: 'border-l-amber-warm', chip: 'bg-amber-soft text-amber-ink' },
  missing: { edge: 'border-l-rose-muted', chip: 'bg-rose-soft text-rose-ink' },
};

interface DecisionBoardProps {
  requirements: Requirement[];
  decisions: Decisions;
  onDecide: (requirementId: string, decision: Decision) => void;
}

export function DecisionBoard({ requirements, decisions, onDecide }: DecisionBoardProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<Decision | null>(null);

  return (
    <section aria-labelledby="board-heading" className="page-enter space-y-6">
      <div className="space-y-2 section-head">
        <p className="eyebrow">Scope Decisions</p>
        <h2 id="board-heading" className="section-title">
          Decision Board
        </h2>
        <p className="section-lede">
          Drag each requirement to its decision, or use the menu on its card. Use Save in the header
          to keep your decisions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {COLUMNS.map((column) => {
          const items = requirements.filter(
            (r) => (decisions[r.id] ?? defaultDecision(r.status)) === column.id
          );
          return (
            <div
              key={column.id}
              data-column={column.id}
              onDragOver={(event) => {
                if (!draggedId) return;
                event.preventDefault();
                setOverColumn(column.id);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setOverColumn(null);
                }
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (draggedId) onDecide(draggedId, column.id);
                setDraggedId(null);
                setOverColumn(null);
              }}
              className={`min-h-40 rounded-card border border-t-4 border-beige p-3 transition-shadow ${column.tone} ${
                overColumn === column.id ? 'ring-2 ring-forest/40' : ''
              }`}
            >
              <div className="flex items-baseline justify-between gap-2 px-1 pb-3">
                <h3 className="font-display text-xl font-semibold text-forest">{column.label}</h3>
                <span className="text-xs tabular-nums text-charcoal-muted">{items.length}</span>
              </div>
              {items.length === 0 && (
                <p className="rounded-card border border-dashed border-beige-line bg-card/50 px-3 py-5 text-center text-xs leading-relaxed text-charcoal-muted">
                  No requirements in this column yet. Move a requirement here using the decision menu on another card.
                </p>
              )}
              <ul className="space-y-3">
                {items.map((req) => (
                  <li
                    key={req.id}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData('text/plain', req.id);
                      event.dataTransfer.effectAllowed = 'move';
                      setDraggedId(req.id);
                    }}
                    onDragEnd={() => {
                      setDraggedId(null);
                      setOverColumn(null);
                    }}
                    className={`card card-hover cursor-grab space-y-3 border-l-4 p-4 active:cursor-grabbing ${STATUS[req.status].edge}`}
                  >
                    <p className="font-display text-lg leading-snug text-charcoal">{req.name}</p>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] ${STATUS[req.status].chip}`}
                    >
                      {req.status}
                    </span>
                    <select
                      aria-label={`Decision for ${req.name}`}
                      value={column.id}
                      onChange={(e) => onDecide(req.id, e.target.value as Decision)}
                      className="field w-full cursor-pointer px-2.5 py-1.5 text-xs font-semibold"
                    >
                      {COLUMNS.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
