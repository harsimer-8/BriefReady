import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleSlash,
  Clock,
  Copy,
  FileJson,
  FilePlus2,
  FileText,
  GitCompareArrows,
  HelpCircle,
  Loader2,
  PencilLine,
  PlusCircle,
  Upload,
} from 'lucide-react';
import {
  BriefApiError,
  MAX_TEXT_LENGTH,
  SAMPLE_MEETING_NOTES,
  SAMPLE_PROJECT_REQUEST,
  analyze,
  formatBriefAsMarkdown,
  getSampleBrief,
  parsePreviousBriefJson,
  refine,
  sanitizeAnalysis,
} from './api';
import { EditableBriefSection } from './components/EditableBriefSection';
import { ErrorBanner } from './components/ErrorBanner';
import { GapsAndSuggestionsSection } from './components/GapsAndSuggestionsSection';
import { QuestionsSection } from './components/QuestionsSection';
import { RefinementChangesSection } from './components/RefineSection';
import {
  RequirementsSection,
  type RequirementFilter,
} from './components/RequirementsSection';
import type {
  ApiErrorInfo,
  BriefAnalysis,
  ProjectBrief,
  RefinementChange,
} from './types';

type WorkflowMode = 'new' | 'existing';
type PageId =
  | 'home'
  | 'changes'
  | 'requirements'
  | 'questions'
  | 'suggestions'
  | 'brief';

const VALID_PAGES: PageId[] = [
  'home',
  'changes',
  'requirements',
  'questions',
  'suggestions',
  'brief',
];

function getPageFromHash(): PageId {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (raw === '' || raw === 'home' || raw === 'start') return 'home';
  if ((VALID_PAGES as string[]).includes(raw)) {
    return raw as PageId;
  }
  return 'home';
}

function getHashForPage(page: PageId): string {
  return page === 'home' ? '#/' : `#/${page}`;
}

function briefsEqual(a: ProjectBrief, b: ProjectBrief): boolean {
  if (a.title !== b.title || a.summary !== b.summary) return false;
  if (a.deliverables.length !== b.deliverables.length) return false;
  return a.deliverables.every((item, idx) => item === b.deliverables[idx]);
}

function downloadBlob(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'project-brief'
  );
}

export default function App() {
  const [page, setPage] = useState<PageId>(() => getPageFromHash());
  const [mode, setMode] = useState<WorkflowMode>('new');

  // New project state
  const [projectRequest, setProjectRequest] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<ApiErrorInfo | null>(null);
  const [analysis, setAnalysis] = useState<BriefAnalysis | null>(null);
  const [originalBrief, setOriginalBrief] = useState<ProjectBrief | null>(null);
  const [requirementFilter, setRequirementFilter] =
    useState<RequirementFilter>('all');
  const [highlightedRequirementId, setHighlightedRequirementId] = useState<
    string | null
  >(null);

  // Existing project (refine) state — separate from New project state
  const [oldBriefJson, setOldBriefJson] = useState('');
  const [meetingNotes, setMeetingNotes] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<ApiErrorInfo | null>(null);
  const [refinementChanges, setRefinementChanges] = useState<
    RefinementChange[] | null
  >(null);
  const [refinedAnalysis, setRefinedAnalysis] = useState<BriefAnalysis | null>(
    null
  );
  const [originalRefinedBrief, setOriginalRefinedBrief] =
    useState<ProjectBrief | null>(null);
  const [appliedChangeIds, setAppliedChangeIds] = useState<string[]>([]);

  // Shared UI state
  const [copiedBrief, setCopiedBrief] = useState(false);

  const highlightTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingScrollRequirementRef = useRef<string | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      setPage(getPageFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (page === 'requirements' && pendingScrollRequirementRef.current) {
      const targetId = pendingScrollRequirementRef.current;
      pendingScrollRequirementRef.current = null;
      window.requestAnimationFrame(() => {
        const el = document.getElementById(`req-${targetId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [page]);

  function navigateTo(nextPage: PageId) {
    setPage(nextPage);
    const nextHash = getHashForPage(nextPage);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }

  const activeAnalysis = mode === 'new' ? analysis : refinedAnalysis;
  const hasActiveResults =
    mode === 'new'
      ? analysis !== null
      : refinedAnalysis !== null && refinementChanges !== null;

  const pageOrder = useMemo<Array<{ id: PageId; label: string }>>(() => {
    if (!hasActiveResults) {
      return [{ id: 'home', label: 'Home' }];
    }
    if (mode === 'existing') {
      return [
        { id: 'home', label: 'Home' },
        { id: 'brief', label: 'Brief' },
        { id: 'changes', label: 'Changes' },
        { id: 'requirements', label: 'Requirements' },
        { id: 'questions', label: 'Questions' },
        { id: 'suggestions', label: 'Suggestions' },
      ];
    }
    return [
      { id: 'home', label: 'Home' },
      { id: 'brief', label: 'Brief' },
      { id: 'requirements', label: 'Requirements' },
      { id: 'questions', label: 'Questions' },
      { id: 'suggestions', label: 'Suggestions' },
    ];
  }, [hasActiveResults, mode]);

  const currentPageIndex = pageOrder.findIndex((item) => item.id === page);
  const prevPage =
    currentPageIndex > 0 ? pageOrder[currentPageIndex - 1] : null;
  const nextPage =
    currentPageIndex >= 0 && currentPageIndex < pageOrder.length - 1
      ? pageOrder[currentPageIndex + 1]
      : null;

  const requestCharCount = projectRequest.length;
  const requestOverLimit = requestCharCount > MAX_TEXT_LENGTH;
  const canAnalyze =
    projectRequest.trim().length > 0 && !requestOverLimit && !isAnalyzing;

  const notesCharCount = meetingNotes.length;
  const notesOverLimit = notesCharCount > MAX_TEXT_LENGTH;
  const canRefine =
    oldBriefJson.trim().length > 0 &&
    meetingNotes.trim().length > 0 &&
    !notesOverLimit &&
    !isRefining;

  const isNewBriefModified =
    analysis !== null &&
    originalBrief !== null &&
    !briefsEqual(analysis.brief, originalBrief);

  const isRefinedBriefModified =
    refinedAnalysis !== null &&
    originalRefinedBrief !== null &&
    !briefsEqual(refinedAnalysis.brief, originalRefinedBrief);

  function handleFillNewSample() {
    setProjectRequest(SAMPLE_PROJECT_REQUEST);
    setAnalyzeError(null);
    const input = document.getElementById('project-request-input');
    if (input instanceof HTMLTextAreaElement) {
      input.focus();
    }
  }

  function handleFillExistingSample() {
    setOldBriefJson(JSON.stringify(getSampleBrief(), null, 2));
    setMeetingNotes(SAMPLE_MEETING_NOTES);
    setRefineError(null);
  }

  function handleUseCurrentBriefInRefine() {
    if (!analysis) return;
    setOldBriefJson(JSON.stringify(sanitizeAnalysis(analysis), null, 2));
    setRefineError(null);
  }

  function handleSendCurrentToRefine() {
    if (!analysis) return;
    setOldBriefJson(JSON.stringify(sanitizeAnalysis(analysis), null, 2));
    setRefineError(null);
    setMode('existing');
    navigateTo('home');
  }

  function handleJsonFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setOldBriefJson(reader.result);
        setRefineError(null);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }

  async function handleAnalyzeSubmit(event?: FormEvent) {
    event?.preventDefault();
    if (!canAnalyze) return;

    setIsAnalyzing(true);
    setAnalyzeError(null);
    setRequirementFilter('all');

    try {
      const result = await analyze(projectRequest);
      setAnalysis(result);
      setOriginalBrief({
        title: result.brief.title,
        summary: result.brief.summary,
        deliverables: [...result.brief.deliverables],
      });
      navigateTo('brief');
    } catch (err) {
      if (err instanceof BriefApiError) {
        setAnalyzeError(err.info);
      } else {
        setAnalyzeError({
          status: null,
          title: 'Unexpected error',
          message:
            err instanceof Error
              ? err.message
              : 'Something went wrong while analyzing the request.',
        });
      }
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleRefineSubmit(event?: FormEvent) {
    event?.preventDefault();
    if (!canRefine) return;

    let previousBrief: BriefAnalysis;
    try {
      previousBrief = parsePreviousBriefJson(oldBriefJson);
    } catch (err) {
      if (err instanceof BriefApiError) {
        setRefineError(err.info);
      } else {
        setRefineError({
          status: null,
          title: 'Invalid previous brief',
          message: 'Please provide a valid brief JSON object.',
        });
      }
      return;
    }

    setIsRefining(true);
    setRefineError(null);
    setAppliedChangeIds([]);
    setRequirementFilter('all');

    try {
      const response = await refine(previousBrief, meetingNotes);
      setRefinementChanges(response.changes);
      const nextBrief = sanitizeAnalysis(previousBrief);
      setRefinedAnalysis(nextBrief);
      setOriginalRefinedBrief({
        title: nextBrief.brief.title,
        summary: nextBrief.brief.summary,
        deliverables: [...nextBrief.brief.deliverables],
      });
      navigateTo('brief');
    } catch (err) {
      if (err instanceof BriefApiError) {
        setRefineError(err.info);
      } else {
        setRefineError({
          status: null,
          title: 'Unexpected error',
          message:
            err instanceof Error
              ? err.message
              : 'Something went wrong while refining the brief.',
        });
      }
    } finally {
      setIsRefining(false);
    }
  }

  function handleUpdateBrief(updated: ProjectBrief) {
    const updater = (prev: BriefAnalysis | null) => {
      if (!prev) return prev;
      return {
        requirements: prev.requirements,
        ambiguities: prev.ambiguities,
        missing_information: prev.missing_information,
        suggestions: prev.suggestions,
        questions: prev.questions,
        brief: {
          title: updated.title,
          summary: updated.summary,
          deliverables: updated.deliverables,
        },
      };
    };
    if (mode === 'new') {
      setAnalysis(updater);
    } else {
      setRefinedAnalysis(updater);
    }
  }

  function handleResetActiveBrief() {
    if (mode === 'new' && originalBrief) {
      handleUpdateBrief({
        title: originalBrief.title,
        summary: originalBrief.summary,
        deliverables: [...originalBrief.deliverables],
      });
    } else if (mode === 'existing' && originalRefinedBrief) {
      handleUpdateBrief({
        title: originalRefinedBrief.title,
        summary: originalRefinedBrief.summary,
        deliverables: [...originalRefinedBrief.deliverables],
      });
      setAppliedChangeIds([]);
    }
  }

  function handleApplyChangeToDeliverables(change: RefinementChange) {
    if (!refinedAnalysis) return;
    const text = change.after.trim();
    if (!text) return;
    setRefinedAnalysis((prev) => {
      if (!prev) return prev;
      return {
        requirements: prev.requirements,
        ambiguities: prev.ambiguities,
        missing_information: prev.missing_information,
        suggestions: prev.suggestions,
        questions: prev.questions,
        brief: {
          title: prev.brief.title,
          summary: prev.brief.summary,
          deliverables: [...prev.brief.deliverables, text],
        },
      };
    });
    setAppliedChangeIds((prev) =>
      prev.includes(change.id) ? prev : [...prev, change.id]
    );
  }

  function handleJumpToRequirement(requirementId: string) {
    setRequirementFilter('all');
    setHighlightedRequirementId(requirementId);

    if (page !== 'requirements') {
      pendingScrollRequirementRef.current = requirementId;
      navigateTo('requirements');
    } else {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(`req-${requirementId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }

    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedRequirementId(null);
    }, 2600);
  }

  async function handleCopyMarkdown(target: BriefAnalysis) {
    const markdown = formatBriefAsMarkdown(target);
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = markdown;
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      document.body.removeChild(helper);
    }
    setCopiedBrief(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedBrief(false);
    }, 2000);
  }

  function handleDownloadMarkdown(target: BriefAnalysis) {
    const markdown = formatBriefAsMarkdown(target);
    downloadBlob(
      markdown,
      `${slugifyTitle(target.brief.title)}.md`,
      'text/markdown;charset=utf-8'
    );
  }

  function handleDownloadJson(target: BriefAnalysis) {
    const json = JSON.stringify(sanitizeAnalysis(target), null, 2);
    downloadBlob(
      json,
      `${slugifyTitle(target.brief.title)}.json`,
      'application/json;charset=utf-8'
    );
  }

  function handleHeaderSampleAction() {
    if (mode === 'new') {
      handleFillNewSample();
    } else {
      handleFillExistingSample();
    }
    if (page !== 'home') {
      navigateTo('home');
    }
  }

  const confirmedCount =
    activeAnalysis?.requirements.filter((r) => r.status === 'confirmed')
      .length ?? 0;
  const unclearCount =
    activeAnalysis?.requirements.filter((r) => r.status === 'unclear').length ??
    0;
  const missingCount =
    activeAnalysis?.requirements.filter((r) => r.status === 'missing').length ??
    0;

  const newChangesCount =
    refinementChanges?.filter((c) => c.type === 'new').length ?? 0;
  const modifiedChangesCount =
    refinementChanges?.filter((c) => c.type === 'modified').length ?? 0;
  const pendingChangesCount =
    refinementChanges?.filter((c) => c.type === 'pending').length ?? 0;
  const conflictingChangesCount =
    refinementChanges?.filter((c) => c.type === 'conflicting').length ?? 0;

  const activeBriefIsModified =
    mode === 'new' ? isNewBriefModified : isRefinedBriefModified;

  function renderMissingDataState(title: string) {
    return (
      <div className="card page-enter px-6 py-20 text-center space-y-5">
        <p className="eyebrow">
          BriefReady
        </p>
        <h1 className="text-4xl font-medium text-forest">{title}</h1>
        <p className="text-sm leading-relaxed text-[#565B52] max-w-[44ch] mx-auto">
          Start a new project request or refine an existing brief on the Home page to view this section.
        </p>
        <button
          type="button"
          onClick={() => navigateTo('home')}
          className="btn btn-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Go to Home
        </button>
      </div>
    );
  }

  const isHomePage = page === 'home';

  return (
    <div
      className={`flex flex-col bg-[#F8F3ED] text-[#242923] ${
        'min-h-dvh'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#123B30] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#FFFFFF] focus:outline-2 focus:outline-offset-2 focus:outline-[#EFA8B2]"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 shrink-0 border-b border-beige bg-ivory/95 backdrop-blur-sm">
        <div className="mx-auto flex h-20 max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="font-display text-[1.75rem] font-bold tracking-tight text-forest whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest rounded-sm"
          >
            BriefReady
          </button>

          <nav
            aria-label="Primary pages"
            className="hidden lg:flex items-center gap-8 text-sm font-medium"
          >
            {pageOrder.map((item) => {
              const isActive = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigateTo(item.id)}
                  className={`border-b-2 py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123B30] ${
                    isActive
                      ? 'border-forest text-forest font-semibold'
                      : 'border-transparent text-charcoal hover:border-blush hover:text-forest'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            {activeAnalysis ? (
              <button
                type="button"
                onClick={() => handleCopyMarkdown(activeAnalysis)}
                className="btn btn-sm btn-primary"
              >
                {copiedBrief ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-blush" aria-hidden="true" />
                    Copied Brief
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Brief
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleHeaderSampleAction}
                className="btn btn-sm btn-accent"
              >
                Fill Sample
              </button>
            )}
          </div>
        </div>

        {hasActiveResults && (
          <nav
            aria-label="Mobile page navigation"
            className="flex lg:hidden items-center gap-1.5 overflow-x-auto border-t border-beige px-4 py-2"
          >
            {pageOrder.map((item) => {
              const isActive = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigateTo(item.id)}
                  className={`rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#123B30] text-[#FFFFFF]'
                      : 'text-[#565B52] hover:bg-[#F8F3ED] hover:text-[#123B30]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <main
        id="main-content"
        key={page}
        className={`mx-auto w-full max-w-[1200px] flex-1 px-6 lg:px-8 ${
          isHomePage
            ? 'flex flex-col justify-center py-10 lg:py-14 gap-5'
            : 'py-8 lg:py-12 space-y-8'
        }`}
      >
        {/* PAGE: HOME */}
        {page === 'home' && (
          <div className="page-enter flex flex-col justify-center gap-6">
            <section
              id="start"
              className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16"
            >
              <div className="space-y-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#7A323F]">
                  Requirements Brief Studio
                </p>
                <h1 className="text-[clamp(2.5rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-tight text-forest">
                  Turn raw client input into a clear requirements brief.
                </h1>
                <p className="text-base leading-relaxed text-charcoal max-w-[44ch]">
                  Choose whether you are starting from a fresh project request or updating an existing brief with new meeting notes.
                </p>

                <div className="editorial-rule max-w-[72px]" aria-hidden="true" />

                <div
                  role="tablist"
                  aria-label="Choose project workflow"
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1"
                >
                  <button
                    type="button"
                    role="tab"
                    id="tab-new-project"
                    aria-selected={mode === 'new'}
                    aria-controls="panel-new-project"
                    onClick={() => setMode('new')}
                    className={`card-hover flex items-start gap-3 rounded-card p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123B30] cursor-pointer ${
                      mode === 'new'
                        ? 'border border-forest bg-card ring-1 ring-forest/10'
                        : 'border border-beige bg-card/60 hover:bg-card hover:border-beige-line'
                    }`}
                  >
                    <FilePlus2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        mode === 'new' ? 'text-[#123B30]' : 'text-[#565B52]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <span
                        className={`block font-display text-lg font-semibold ${
                          mode === 'new' ? 'text-[#123B30]' : 'text-[#242923]'
                        }`}
                      >
                        New project
                      </span>
                      <span className="block text-xs leading-snug text-[#565B52]">
                        Start with a fresh client request to extract requirements, questions, suggestions, and an editable brief.
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    id="tab-existing-project"
                    aria-selected={mode === 'existing'}
                    aria-controls="panel-existing-project"
                    onClick={() => setMode('existing')}
                    className={`card-hover flex items-start gap-3 rounded-card p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123B30] cursor-pointer ${
                      mode === 'existing'
                        ? 'border border-forest bg-card ring-1 ring-forest/10'
                        : 'border border-beige bg-card/60 hover:bg-card hover:border-beige-line'
                    }`}
                  >
                    <GitCompareArrows
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        mode === 'existing' ? 'text-[#B86A77]' : 'text-[#565B52]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <span
                        className={`block font-display text-lg font-semibold ${
                          mode === 'existing'
                            ? 'text-[#123B30]'
                            : 'text-[#242923]'
                        }`}
                      >
                        Existing project
                      </span>
                      <span className="block text-xs leading-snug text-[#565B52]">
                        Enter your old brief and new meeting notes to spot changes and generate an updated brief.
                      </span>
                    </div>
                  </button>
                </div>

                {hasActiveResults && !isAnalyzing && !isRefining && (
                  <div className="pt-4 space-y-3 border-t border-beige">
                    <p className="eyebrow">
                      Open active brief
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {pageOrder
                        .filter((item) => item.id !== 'home')
                        .map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => navigateTo(item.id)}
                            className="btn btn-sm btn-secondary"
                          >
                            {item.label}
                            <ArrowRight
                              className="h-3 w-3 text-rose-muted"
                              aria-hidden="true"
                            />
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              {mode === 'new' ? (
                <div className="hero-art min-w-0">
                <form
                  id="panel-new-project"
                  role="tabpanel"
                  aria-labelledby="tab-new-project"
                  onSubmit={handleAnalyzeSubmit}
                  className="card page-enter p-6 sm:p-8 space-y-4 shadow-lift"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <label
                      htmlFor="project-request-input"
                      className="label"
                    >
                      Fresh project request
                    </label>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        requestOverLimit
                          ? 'font-semibold text-[#7A323F] underline'
                          : 'text-[#565B52]'
                      }`}
                    >
                      {requestCharCount.toLocaleString()} /{' '}
                      {MAX_TEXT_LENGTH.toLocaleString()} chars
                    </span>
                  </div>

                  <textarea
                    id="project-request-input"
                    rows={7}
                    value={projectRequest}
                    disabled={isAnalyzing}
                    onChange={(e) => setProjectRequest(e.target.value)}
                    placeholder="Paste the client's project description, goals, constraints, and timeline..."
                    className={`w-full resize-none rounded-lg border bg-paper px-4 py-3 text-[15px] leading-relaxed text-[#242923] placeholder:text-[#565B52]/50 transition-colors focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 disabled:bg-[#F1EAE0] disabled:text-[#565B52] lg:h-[240px] ${
                      requestOverLimit
                        ? 'border-[#B86A77] focus:border-[#B86A77] focus:ring-[#B86A77]/20'
                        : 'border-[#E8DED2] focus:border-[#123B30] focus:ring-[#123B30]/15'
                    }`}
                  />

                  {requestOverLimit && (
                    <p className="text-xs font-medium text-[#7A323F]">
                      Request exceeds the {MAX_TEXT_LENGTH.toLocaleString()}-character limit. Trim your text before analyzing.
                    </p>
                  )}

                  {isAnalyzing && (
                    <div
                      aria-busy="true"
                      className="flex items-center gap-2 text-xs font-medium text-[#123B30]"
                    >
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E8DED2]">
                        <span className="block h-full w-1/2 rounded-full bg-[#123B30] animate-pulse" />
                      </span>
                      <span className="whitespace-nowrap">
                        Building your brief...
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={handleFillNewSample}
                      disabled={isAnalyzing}
                      className="btn btn-secondary"
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      Load sample request
                    </button>

                    <button
                      type="submit"
                      disabled={!canAnalyze}
                      className="btn btn-primary"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          {analysis ? 'Re-analyze request' : 'Analyze request'}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
                </div>
              ) : (
                <div className="hero-art min-w-0">
                <form
                  id="panel-existing-project"
                  role="tabpanel"
                  aria-labelledby="tab-existing-project"
                  onSubmit={handleRefineSubmit}
                  className="card page-enter p-6 sm:p-8 space-y-4 shadow-lift"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="old-brief-input"
                        className="label"
                      >
                        Old brief (JSON)
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        {analysis && (
                          <button
                            type="button"
                            onClick={handleUseCurrentBriefInRefine}
                            disabled={isRefining}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#123B30] underline decoration-[#6B8E76] underline-offset-4 hover:text-[#3D6A4F] disabled:opacity-45 whitespace-nowrap cursor-pointer"
                          >
                            Use current brief
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isRefining}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#565B52] hover:text-[#123B30] disabled:opacity-45 whitespace-nowrap cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          Upload .json
                        </button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".json,application/json"
                          onChange={handleJsonFileUpload}
                          className="sr-only"
                        />
                      </div>
                    </div>

                    <textarea
                      id="old-brief-input"
                      rows={4}
                      value={oldBriefJson}
                      disabled={isRefining}
                      onChange={(e) => {
                        setOldBriefJson(e.target.value);
                        if (refineError) setRefineError(null);
                      }}
                      placeholder='Paste your previously exported BriefReady JSON...'
                      className="field w-full resize-none px-3.5 py-2.5 font-mono text-xs leading-relaxed placeholder:font-sans placeholder:text-sm disabled:opacity-60 lg:h-[140px]"
                    />
                  </div>

                  <div className="space-y-1.5 border-t border-beige pt-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <label
                        htmlFor="meeting-notes-input"
                        className="label"
                      >
                        New meeting notes
                      </label>
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          notesOverLimit
                            ? 'font-semibold text-[#7A323F] underline'
                            : 'text-[#565B52]'
                        }`}
                      >
                        {notesCharCount.toLocaleString()} /{' '}
                        {MAX_TEXT_LENGTH.toLocaleString()} chars
                      </span>
                    </div>

                    <textarea
                      id="meeting-notes-input"
                      rows={4}
                      value={meetingNotes}
                      disabled={isRefining}
                      onChange={(e) => setMeetingNotes(e.target.value)}
                      placeholder="Paste follow-up meeting notes, decisions, added features, or scope changes..."
                      className={`w-full resize-none rounded-lg border bg-paper px-3.5 py-2.5 text-sm leading-relaxed text-[#242923] placeholder:text-[#565B52]/50 transition-colors focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 disabled:bg-[#F1EAE0] disabled:text-[#565B52] lg:h-[140px] ${
                        notesOverLimit
                          ? 'border-[#B86A77] focus:border-[#B86A77] focus:ring-[#B86A77]/20'
                          : 'border-[#E8DED2] focus:border-[#123B30] focus:ring-[#123B30]/15'
                      }`}
                    />

                    {notesOverLimit && (
                      <p className="text-xs font-medium text-[#7A323F]">
                        Meeting notes exceed the {MAX_TEXT_LENGTH.toLocaleString()}-character limit. Shorten your text to continue.
                      </p>
                    )}
                  </div>

                  {isRefining && (
                    <div
                      aria-busy="true"
                      className="flex items-center gap-2 text-xs font-medium text-[#123B30]"
                    >
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E8DED2]">
                        <span className="block h-full w-1/2 rounded-full bg-[#123B30] animate-pulse" />
                      </span>
                      <span className="whitespace-nowrap">
                        Comparing changes...
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={handleFillExistingSample}
                      disabled={isRefining}
                      className="btn btn-secondary"
                    >
                      <FileJson className="h-4 w-4" aria-hidden="true" />
                      Load sample brief &amp; notes
                    </button>

                    <button
                      type="submit"
                      disabled={!canRefine}
                      className="btn btn-primary"
                    >
                      {isRefining ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Generating...
                        </>
                      ) : (
                        <>
                          {refinedAnalysis ? 'Re-run refinement' : 'Get new brief'}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
                </div>
              )}
            </section>

            {mode === 'new' && analyzeError && (
              <ErrorBanner
                error={analyzeError}
                onRetry={canAnalyze ? () => handleAnalyzeSubmit() : undefined}
                onDismiss={() => setAnalyzeError(null)}
              />
            )}

            {mode === 'existing' && refineError && (
              <ErrorBanner
                error={refineError}
                onRetry={canRefine ? () => handleRefineSubmit() : undefined}
                onDismiss={() => setRefineError(null)}
              />
            )}
          </div>
        )}

        {/* PAGE: CHANGES */}
        {page === 'changes' &&
          (refinementChanges !== null && refinedAnalysis !== null ? (
            <RefinementChangesSection
              changes={refinementChanges}
              appliedChangeIds={appliedChangeIds}
              onApplyChangeToDeliverables={handleApplyChangeToDeliverables}
              onJumpToRequirement={handleJumpToRequirement}
              subHeader={
                <section
                  aria-label="Refinement overview counts"
                  className="card stat-strip"
                >
                  <div className="stat">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#123B30]">
                      <PlusCircle
                        className="h-3.5 w-3.5 text-[#3D6A4F]"
                        aria-hidden="true"
                      />
                      New
                    </p>
                    <p className="stat-value text-forest">
                      {newChangesCount}
                    </p>
                  </div>
                  <div className="stat">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#5C4014]">
                      <PencilLine
                        className="h-3.5 w-3.5 text-[#8F6524]"
                        aria-hidden="true"
                      />
                      Modified
                    </p>
                    <p className="stat-value text-forest">
                      {modifiedChangesCount}
                    </p>
                  </div>
                  <div className="stat">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#565B52]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Pending
                    </p>
                    <p className="stat-value text-forest">
                      {pendingChangesCount}
                    </p>
                  </div>
                  <div className="stat">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#5B232D]">
                      <AlertTriangle
                        className="h-3.5 w-3.5 text-[#8F3F4D]"
                        aria-hidden="true"
                      />
                      Conflicting
                    </p>
                    <p className="stat-value text-forest">
                      {conflictingChangesCount}
                    </p>
                  </div>
                  <div className="stat">
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#565B52]">
                      Deliverables
                    </p>
                    <p className="stat-value text-forest">
                      {refinedAnalysis.brief.deliverables.length}
                    </p>
                  </div>
                </section>
              }
            />
          ) : (
            renderMissingDataState('No refinement changes yet')
          ))}

        {/* PAGE: REQUIREMENTS */}
        {page === 'requirements' &&
          (activeAnalysis ? (
            <RequirementsSection
              requirements={activeAnalysis.requirements}
              activeFilter={requirementFilter}
              onFilterChange={setRequirementFilter}
              highlightedId={highlightedRequirementId}
              subHeader={
                <section
                  aria-label="Requirements overview counts"
                  className="card stat-strip"
                >
                  <div className="stat">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#123B30]">
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[#3D6A4F]"
                        aria-hidden="true"
                      />
                      Confirmed
                    </p>
                    <p className="stat-value text-sage">
                      {confirmedCount}
                    </p>
                  </div>
                  <div className="stat">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#5C4014]">
                      <HelpCircle
                        className="h-3.5 w-3.5 text-[#8F6524]"
                        aria-hidden="true"
                      />
                      Unclear
                    </p>
                    <p className="stat-value text-amber-warm">
                      {unclearCount}
                    </p>
                  </div>
                  <div className="stat">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#5B232D]">
                      <CircleSlash
                        className="h-3.5 w-3.5 text-[#8F3F4D]"
                        aria-hidden="true"
                      />
                      Missing
                    </p>
                    <p className="stat-value text-rose-muted">
                      {missingCount}
                    </p>
                  </div>
                  <div className="stat">
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#565B52]">
                      Questions
                    </p>
                    <p className="stat-value text-forest">
                      {activeAnalysis.questions.length}
                    </p>
                  </div>
                  <div className="stat">
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#565B52]">
                      Deliverables
                    </p>
                    <p className="stat-value text-forest">
                      {activeAnalysis.brief.deliverables.length}
                    </p>
                  </div>
                </section>
              }
            />
          ) : (
            renderMissingDataState('No requirements loaded yet')
          ))}

        {/* PAGE: QUESTIONS */}
        {page === 'questions' &&
          (activeAnalysis ? (
            <QuestionsSection
              questions={activeAnalysis.questions}
              onJumpToRequirement={handleJumpToRequirement}
            />
          ) : (
            renderMissingDataState('No clarification questions yet')
          ))}

        {/* PAGE: SUGGESTIONS */}
        {page === 'suggestions' &&
          (activeAnalysis ? (
            <GapsAndSuggestionsSection
              ambiguities={activeAnalysis.ambiguities}
              missingInformation={activeAnalysis.missing_information}
              suggestions={activeAnalysis.suggestions}
            />
          ) : (
            renderMissingDataState('No ambiguities or suggestions yet')
          ))}

        {/* PAGE: BRIEF */}
        {page === 'brief' &&
          (activeAnalysis ? (
            <EditableBriefSection
              brief={activeAnalysis.brief}
              heading={
                mode === 'existing' ? 'New Editable Brief' : 'Editable Brief'
              }
              description={
                mode === 'existing'
                  ? 'Review changes, apply new or modified items, and edit or export your updated brief.'
                  : 'Edit the title, summary, and deliverables directly. Download as JSON to refine later with new meeting notes.'
              }
              isModified={activeBriefIsModified}
              onUpdateBrief={handleUpdateBrief}
              onResetBrief={handleResetActiveBrief}
              onCopyMarkdown={() => handleCopyMarkdown(activeAnalysis)}
              onDownloadMarkdown={() => handleDownloadMarkdown(activeAnalysis)}
              onDownloadJson={() => handleDownloadJson(activeAnalysis)}
              onSendToRefine={
                mode === 'new' ? handleSendCurrentToRefine : undefined
              }
              copied={copiedBrief}
            />
          ) : (
            renderMissingDataState('No brief available yet')
          ))}

        {/* PREV / NEXT PAGE NAVIGATION */}
        {page !== 'home' && hasActiveResults && (
          <div className="flex flex-col gap-3 border-t border-beige pt-6 sm:flex-row sm:items-center sm:justify-between">
            {prevPage ? (
              <button
                type="button"
                onClick={() => navigateTo(prevPage.id)}
                className="btn btn-secondary"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to {prevPage.label}
              </button>
            ) : (
              <div />
            )}

            {nextPage ? (
              <button
                type="button"
                onClick={() => navigateTo(nextPage.id)}
                className="btn btn-primary"
              >
                Next: {nextPage.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="btn btn-secondary"
              >
                Back to Home
              </button>
            )}
          </div>
        )}
      </main>

      <footer
        className={`footer-band shrink-0 bg-forest ${
          isHomePage ? '' : 'mt-10'
        }`}
      >
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-6 py-10 text-sm text-ivory/80 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p className="flex items-center gap-3 font-display text-3xl font-semibold text-ivory">
            BriefReady
            <span className="spark text-blush" aria-hidden="true" />
          </p>
          <p>Structured project intake and iterative brief refinement</p>
        </div>
      </footer>
    </div>
  );
}
