import type { BriefAnalysis, ProjectBrief, RefinementChange } from './types';

export type Decision = 'proposed' | 'pending' | 'approved' | 'rejected';
export type Decisions = Record<string, Decision>;

export interface ProjectSnapshot {
  savedAt: string;
  mode: 'new' | 'existing';
  analysis: BriefAnalysis;
  originalBrief: ProjectBrief;
  decisions: Decisions;
  changes: RefinementChange[] | null;
  appliedChangeIds: string[];
  warnings?: string[];
  notes?: string | null;
}

export interface SavedProject {
  id: string;
  /** Newest first. */
  history: ProjectSnapshot[];
}

const STORAGE_KEY = 'briefready.projects.v1';
const MAX_HISTORY = 20;

/** Confirmed requirements start approved; everything else still needs a decision. */
export function defaultDecision(status: string): Decision {
  return status === 'confirmed' ? 'approved' : 'pending';
}

export function loadProjects(): SavedProject[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p) => p && typeof p.id === 'string' && p.history?.[0]?.analysis?.brief
    );
  } catch {
    return [];
  }
}

/** Returns false when the browser refuses storage (private mode, quota). */
export function storeProjects(projects: SavedProject[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    return true;
  } catch {
    return false;
  }
}

/** Adds a version to an existing project, or creates a new one. */
export function addVersion(
  projects: SavedProject[],
  id: string,
  snapshot: ProjectSnapshot
): SavedProject[] {
  const previous = projects.find((p) => p.id === id)?.history ?? [];
  const project = { id, history: [snapshot, ...previous].slice(0, MAX_HISTORY) };
  return [project, ...projects.filter((p) => p.id !== id)];
}
