import { FolderOpen, Trash2 } from 'lucide-react';
import type { SavedProject } from '../projects';

interface ProjectsSectionProps {
  projects: SavedProject[];
  onOpen: (projectId: string, versionIndex: number) => void;
  onDelete: (projectId: string) => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function ProjectsSection({ projects, onOpen, onDelete }: ProjectsSectionProps) {
  return (
    <section aria-labelledby="projects-heading" className="page-enter space-y-6">
      <div className="space-y-2 section-head">
        <p className="eyebrow">Library</p>
        <h2 id="projects-heading" className="section-title">
          Saved Projects
        </h2>
        <p className="section-lede">
          Saved in this browser only. Clearing your browser data removes them, so download the JSON
          of anything important.
        </p>
      </div>

      {projects.length === 0 ? (
        <p className="card px-6 py-12 text-center text-sm text-charcoal-muted">
          No saved projects yet. Analyze a request, then choose Save in the header.
        </p>
      ) : (
        <ul className="space-y-4">
          {projects.map((project) => {
            const latest = project.history[0];
            const title = latest.analysis.brief.title.trim() || 'Untitled project';
            return (
              <li key={project.id} className="card card-hover space-y-4 px-5 py-5 sm:px-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <h3 className="font-display text-2xl font-semibold text-forest">{title}</h3>
                    <p className="text-xs text-charcoal-muted">
                      {latest.mode === 'new' ? 'New project' : 'Refined project'} · Last saved{' '}
                      {formatDate(latest.savedAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => onOpen(project.id, 0)} className="btn btn-sm btn-primary">
                      <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete "${title}" and its history?`)) onDelete(project.id);
                      }}
                      className="btn btn-sm btn-secondary"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>

                <details className="border-t border-beige pt-3">
                  <summary className="cursor-pointer text-xs font-semibold text-forest">
                    Project history ({project.history.length}{' '}
                    {project.history.length === 1 ? 'version' : 'versions'})
                  </summary>
                  <ol className="mt-2 divide-y divide-beige">
                    {project.history.map((version, index) => (
                      <li
                        key={`${version.savedAt}-${index}`}
                        className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs text-charcoal-muted"
                      >
                        <span>
                          {formatDate(version.savedAt)} · {version.analysis.brief.deliverables.length}{' '}
                          deliverables
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpen(project.id, index)}
                          className="cursor-pointer font-semibold text-forest underline decoration-blush decoration-2 underline-offset-4"
                        >
                          Open this version
                        </button>
                      </li>
                    ))}
                  </ol>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
