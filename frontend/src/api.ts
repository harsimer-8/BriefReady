  import type {
  ApiErrorInfo,
  BriefAnalysis,
  ClarificationQuestion,
  InsightsResponse,
  ProjectBrief,
  RefineResponse,
  RefinementChange,
  Requirement,
} from './types';

/**
 * Toggle between hardcoded local sample data (true) and the real FastAPI backend (false).
 * Both modes share identical input/output shapes so UI components never need to change.
 */
export const USE_MOCK = false;

export const SAMPLE_PROJECT_REQUEST =
  'Build a modern website for my bakery with online ordering and booking. I need it ASAP.';

export const SAMPLE_MEETING_NOTES =
  'Client follow-up meeting: Go with a minimalist design instead of generic modern styling. Enable online payment at checkout. Add a loyalty points program for returning customers. We no longer need booking—remove booking from the scope.';

export const MAX_TEXT_LENGTH = 8000;

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:8000'
).replace(/\/+$/, '');

const MOCK_DELAY_MS = 1000;

const MOCK_ANALYSIS: BriefAnalysis = {
  requirements: [
    {
      id: 'req-1',
      name: 'Bakery website',
      status: 'confirmed',
      evidence: 'website for my bakery',
      note: 'Core web presence to present the bakery, its story, hours, and menu.',
    },
    {
      id: 'req-2',
      name: 'Online ordering',
      status: 'confirmed',
      evidence: 'online ordering',
      note: 'Customers need to place bakery orders directly through the website.',
    },
    {
      id: 'req-3',
      name: 'Modern design',
      status: 'unclear',
      evidence: 'modern',
      note: 'Subjective visual direction; confirm preferred layout, typography, colors, and reference sites.',
    },
    {
      id: 'req-4',
      name: 'Booking',
      status: 'unclear',
      evidence: 'booking',
      note: 'Unclear whether this refers to table reservations, custom cake consultations, baking classes, or pickup slots.',
    },
    {
      id: 'req-5',
      name: 'Timeline',
      status: 'unclear',
      evidence: 'ASAP',
      note: 'No target launch date, hard deadline, or phased rollout schedule is specified.',
    },
    {
      id: 'req-6',
      name: 'Payment method',
      status: 'missing',
      evidence: null,
      note: 'No mention of payment provider, accepted payment methods, deposits, or paying online vs. in store.',
    },
  ],
  ambiguities: [
    '"Modern" has no concrete visual direction, brand identity, or reference websites.',
    '"Booking" could mean table reservations, custom cake consultations, or scheduled pickup windows.',
    '"ASAP" does not specify an actual launch date or whether a phased release is acceptable.',
    'Order fulfillment is undefined (in-store pickup, local delivery, shipping, or a mix).',
  ],
  missing_information: [
    'Accepted payment methods, payment gateway preference, and deposit rules for large orders.',
    'Full menu catalog size, pricing structure, allergen labels, and daily inventory limits.',
    'Brand assets (logo, photography, copy), domain ownership, and hosting preferences.',
    'Staff workflow for receiving, confirming, and fulfilling online orders and bookings.',
  ],
  suggestions: [
    'Consider a phased launch: ship the bakery menu and core ordering flow first, then add booking once requirements are finalized.',
    'Display clear allergen icons and order cut-off times on each product page to reduce customer support inquiries.',
    'Send automated order confirmation emails along with a daily morning prep summary for the kitchen team.',
  ],
  questions: [
    {
      id: 'q-1',
      text: 'Which payment methods and checkout provider should online ordering support (e.g., Stripe, Apple Pay, deposits, or pay on pickup)?',
      reason: 'Checkout architecture, PCI compliance scope, and refund workflows depend directly on how payments are collected.',
      requirement_id: 'req-6',
      factors: {
        functional: 5,
        cost: 5,
        dependency: 5,
        rework: 4,
      },
      priority_score: 4.8,
    },
    {
      id: 'q-2',
      text: 'What exactly will customers be booking—tables, tasting appointments, custom cake consultations, or pickup time slots?',
      reason: 'Each booking type requires a different calendar model, capacity rule, and staff confirmation flow.',
      requirement_id: 'req-4',
      factors: {
        functional: 5,
        cost: 4,
        dependency: 4,
        rework: 5,
      },
      priority_score: 4.4,
    },
    {
      id: 'q-3',
      text: 'Will online orders be pickup only, local delivery, or shipped—and are there daily cut-off times or order limits?',
      reason: 'Fulfillment rules determine checkout fields, delivery fee logic, and kitchen capacity controls.',
      requirement_id: 'req-2',
      factors: {
        functional: 4,
        cost: 4,
        dependency: 4,
        rework: 3,
      },
      priority_score: 3.9,
    },
    {
      id: 'q-4',
      text: 'What is your target launch date, and can non-essential features follow in a second release if needed?',
      reason: '"ASAP" cannot be estimated or staffed accurately without a concrete deadline and scope priority.',
      requirement_id: 'req-5',
      factors: {
        functional: 2,
        cost: 4,
        dependency: 4,
        rework: 3,
      },
      priority_score: 3.3,
    },
    {
      id: 'q-5',
      text: 'Can you share 2–3 reference websites that capture the "modern" look and feel you want for the bakery?',
      reason: 'Concrete references align visual design expectations early and prevent late-stage redesigns.',
      requirement_id: 'req-3',
      factors: {
        functional: 2,
        cost: 2,
        dependency: 2,
        rework: 4,
      },
      priority_score: 2.6,
    },
  ],
  brief: {
    title: 'Bakery Website with Online Ordering and Booking',
    summary:
      'Design and build a responsive website for a bakery that lets customers browse products, place online orders, and use a booking flow. Payment handling, exact booking behavior, launch timeline, and visual direction will be confirmed during discovery.',
    deliverables: [
      'Responsive bakery website (home, menu, about, hours, contact)',
      'Online ordering workflow with cart and order confirmation',
      'Booking feature (type and scheduling rules to be confirmed)',
      'Checkout and payment integration (provider and rules pending)',
      'Staff view for managing incoming orders and schedule',
    ],
  },
};

const MOCK_REFINE_RESPONSE: RefineResponse = {
  changes: [
    {
      id: 'chg-1',
      type: 'modified',
      requirement_id: 'req-3',
      before: 'Modern design with unspecified visual style.',
      after: 'Minimalist design aesthetic with clean layouts and restrained typography.',
      evidence: 'Follow-up notes specify a minimalist design direction.',
    },
    {
      id: 'chg-2',
      type: 'modified',
      requirement_id: 'req-6',
      before: 'Payment method missing from the initial request.',
      after: 'Online payment supported directly at checkout.',
      evidence: 'Follow-up notes confirm customers will pay online.',
    },
    {
      id: 'chg-3',
      type: 'new',
      requirement_id: null,
      before: null,
      after: 'Loyalty points program allowing repeat customers to earn and redeem rewards.',
      evidence: 'Follow-up notes introduce a loyalty points feature.',
    },
    {
      id: 'chg-4',
      type: 'conflicting',
      requirement_id: 'req-4',
      before: 'Booking capability requested in the original bakery brief.',
      after: 'No booking needed—conflicts with the original request and requires client sign-off to remove.',
      evidence: 'Follow-up notes state no booking is needed.',
    },
  ],
  updated_analysis: MOCK_ANALYSIS,
  warnings: [],
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function createMockAnalysis(projectRequest: string): BriefAnalysis {
  const request = projectRequest.trim();
  const lower = request.toLowerCase();

  // Keep mock mode useful for frontend demos: derive the sample analysis from
  // the brief instead of returning the bakery fixture for every new project.
  const titleMatch = request.match(/(?:build|create|develop|design)\s+(?:a|an|the)?\s*([^.!?]+)/i);
  let title = titleMatch?.[1]?.trim() || request.split(/[.!?]/)[0]?.trim() || 'New Project';
  title = title.replace(/\s+(?:where|that|which)\s+.*$/i, '').trim();
  title = title.charAt(0).toUpperCase() + title.slice(1);

  const featureText = request.match(/(?:where|that lets|that allows|with)\s+(.+)/i)?.[1] || request;
  const featureParts = featureText
    .replace(/[.!?]+$/, '')
    .split(/,|\band\b/i)
    .map((part) => part.trim().replace(/^(?:users? can|the system should|it should)\s+/i, '').trim())
    .filter((part) => part.length > 2);

  const uniqueFeatures = [...new Set(featureParts)].slice(0, 10);
  const requirements: Requirement[] = uniqueFeatures.map((feature, index) => ({
    id: `mock-req-${index + 1}`,
    name: feature.charAt(0).toUpperCase() + feature.slice(1),
    status: 'confirmed' as const,
    evidence: feature,
    note: `The project brief explicitly requests ${feature}. Further details and acceptance criteria should be confirmed.`,
  }));

  if (requirements.length === 0) {
    requirements.push({
      id: 'mock-req-1',
      name: title,
      status: 'confirmed',
      evidence: request,
      note: 'The project brief identifies this as the core project goal. Detailed functionality needs clarification.',
    });
  }

  return sanitizeAnalysis({
    requirements,
    ambiguities: ['Detailed workflows, user roles, and acceptance criteria need confirmation.', 'Integrations, security expectations, and launch constraints are not fully specified.'],
    missing_information: ['Target users and permissions.', 'Platform, integrations, and technical constraints.', 'Timeline, budget, and acceptance criteria.'],
    suggestions: ['Prioritize the core user journey for the first release.', 'Define measurable acceptance criteria for each requirement.'],
    questions: [],
    brief: {
      title,
      summary: request,
      deliverables: requirements.map((requirement) => requirement.name),
    },
  });
}

function cloneMockAnalysis(): BriefAnalysis {
  return sanitizeAnalysis(MOCK_ANALYSIS);
}

export function getSampleBrief(): BriefAnalysis {
  return cloneMockAnalysis();
}

export function parsePreviousBriefJson(raw: string): BriefAnalysis {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new BriefApiError({
      status: null,
      title: 'Previous brief is empty',
      message: 'Paste your previous brief JSON, or load the sample brief to continue.',
    });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new BriefApiError({
      status: null,
      title: 'Invalid JSON format',
      message:
        'Could not parse the old brief. Make sure it is valid JSON exported from BriefReady.',
    });
  }

  return validateAnalyzePayload(parsed);
}

function cloneMockRefine(): RefineResponse {
  return {
    changes: MOCK_REFINE_RESPONSE.changes.map((change) => ({
      id: change.id,
      type: change.type,
      requirement_id: change.requirement_id,
      before: change.before,
      after: change.after,
      evidence: change.evidence,
    })),
    updated_analysis: cloneMockAnalysis(),
    warnings: [],
  };
}

export class BriefApiError extends Error {
  readonly info: ApiErrorInfo;

  constructor(info: ApiErrorInfo) {
    super(info.message);
    this.name = 'BriefApiError';
    this.info = info;
  }
}

/**
 * Strips any unexpected fields so the object strictly matches the backend schema
 * before sending it back as `previous_brief`.
 */
export function sanitizeAnalysis(analysis: BriefAnalysis): BriefAnalysis {
  const requirements: Requirement[] = analysis.requirements.map((req) => ({
    id: String(req.id),
    name: String(req.name),
    status: req.status,
    evidence: req.evidence === undefined ? null : req.evidence,
    note: req.note === undefined ? null : req.note,
  }));

  const questions: ClarificationQuestion[] = analysis.questions.map((q) => ({
    id: String(q.id),
    text: String(q.text),
    reason: String(q.reason),
    requirement_id: q.requirement_id === undefined ? null : q.requirement_id,
    factors: {
      functional: Number(q.factors.functional),
      cost: Number(q.factors.cost),
      dependency: Number(q.factors.dependency),
      rework: Number(q.factors.rework),
    },
    priority_score: Number(q.priority_score),
  }));

  const brief: ProjectBrief = {
    title: String(analysis.brief.title),
    summary: String(analysis.brief.summary),
    deliverables: analysis.brief.deliverables.map((d) => String(d)),
  };

  return {
    requirements,
    ambiguities: analysis.ambiguities.map((a) => String(a)),
    missing_information: analysis.missing_information.map((m) => String(m)),
    suggestions: analysis.suggestions.map((s) => String(s)),
    questions,
    brief,
  };
}

function formatValidationEntry(entry: unknown): string {
  if (typeof entry === 'string') return entry;
  if (entry && typeof entry === 'object') {
    const obj = entry as { loc?: unknown; msg?: unknown; type?: unknown };
    const locParts = Array.isArray(obj.loc)
      ? obj.loc
          .filter((part) => part !== 'body')
          .map((part) => String(part))
      : [];
    const fieldLabel = locParts.length > 0 ? locParts.join('.') : '';
    const msg = typeof obj.msg === 'string' ? obj.msg : 'Invalid value';
    return fieldLabel ? `${fieldLabel}: ${msg}` : msg;
  }
  return 'Validation error on one of the submitted fields.';
}

async function parseErrorResponse(response: Response): Promise<ApiErrorInfo> {
  const status = response.status;
  let body: unknown = null;

  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (status === 422) {
    const detail =
      body && typeof body === 'object' && 'detail' in body
        ? (body as { detail: unknown }).detail
        : null;

    if (Array.isArray(detail)) {
      const details = detail.map(formatValidationEntry);
      return {
        status,
        title: 'Request validation failed (422)',
        message:
          details.length === 1
            ? details[0]
            : 'Please review the submitted fields and try again.',
        details: details.length > 1 ? details : undefined,
      };
    }

    return {
      status,
      title: 'Request validation failed (422)',
      message:
        typeof detail === 'string'
          ? detail
          : 'The server could not validate your input. Check length and required fields.',
    };
  }

  if (status === 502) {
    const detail =
      body && typeof body === 'object' && 'detail' in body
        ? (body as { detail: unknown }).detail
        : null;
    return {
      status,
      title: 'Upstream service error (502)',
      message:
        typeof detail === 'string' && detail.trim()
          ? detail
          : 'The analysis service returned an invalid response. Please try again.',
    };
  }

  if (status === 503) {
    const detail =
      body && typeof body === 'object' && 'detail' in body
        ? (body as { detail: unknown }).detail
        : null;
    return {
      status,
      title: 'Service temporarily unavailable (503)',
      message:
        typeof detail === 'string' && detail.trim()
          ? detail
          : 'The analysis service is currently unavailable. Please wait a moment and try again.',
    };
  }

  const fallbackDetail =
    body && typeof body === 'object' && 'detail' in body
      ? (body as { detail: unknown }).detail
      : null;

  return {
    status,
    title: `Request failed (${status})`,
    message:
      typeof fallbackDetail === 'string' && fallbackDetail.trim()
        ? fallbackDetail
        : response.statusText || 'An unexpected error occurred while contacting the server.',
  };
}

function buildNetworkError(endpoint: string): BriefApiError {
  return new BriefApiError({
    status: null,
    title: 'Cannot reach the BriefReady API',
    message: `Could not connect to ${API_BASE_URL}${endpoint}. Make sure the FastAPI server is running, CORS allows this origin, and VITE_API_URL is configured correctly.`,
  });
}

function validateAnalyzePayload(data: unknown): BriefAnalysis {
  if (!data || typeof data !== 'object') {
    throw new BriefApiError({
      status: 502,
      title: 'Unexpected response format',
      message: 'The server response was not a valid analysis object.',
    });
  }

  const obj = data as Partial<BriefAnalysis>;
  if (!Array.isArray(obj.requirements) || !Array.isArray(obj.questions) || !obj.brief) {
    throw new BriefApiError({
      status: 502,
      title: 'Incomplete analysis response',
      message: 'The server response is missing required sections (requirements, questions, or brief).',
    });
  }

  return sanitizeAnalysis({
    requirements: obj.requirements,
    ambiguities: Array.isArray(obj.ambiguities) ? obj.ambiguities : [],
    missing_information: Array.isArray(obj.missing_information) ? obj.missing_information : [],
    suggestions: Array.isArray(obj.suggestions) ? obj.suggestions : [],
    questions: obj.questions,
    brief: {
      title: typeof obj.brief.title === 'string' ? obj.brief.title : '',
      summary: typeof obj.brief.summary === 'string' ? obj.brief.summary : '',
      deliverables: Array.isArray(obj.brief.deliverables) ? obj.brief.deliverables : [],
    },
  });
}

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const isStr = (v: unknown) => typeof v === 'string';
const isStrOrNull = (v: unknown) => v === null || typeof v === 'string';
const isStrList = (v: unknown) => Array.isArray(v) && v.every(isStr);
const isOneOf = (v: unknown, options: string[]) => options.includes(v as string);
const isList = (v: unknown, check: (item: Obj) => boolean) =>
  Array.isArray(v) && v.every((item) => isObj(item) && check(item));

function isAnalysis(v: unknown): boolean {
  return (
    isObj(v) &&
    isList(v.requirements, (r) =>
      isStr(r.id) && isStr(r.name) && isOneOf(r.status, ['confirmed', 'unclear', 'missing']) &&
      isStrOrNull(r.evidence) && isStrOrNull(r.note)) &&
    isStrList(v.ambiguities) &&
    isStrList(v.missing_information) &&
    isStrList(v.suggestions) &&
    isList(v.questions, (q) =>
      isStr(q.id) && isStr(q.text) && isStr(q.reason) && isStrOrNull(q.requirement_id) &&
      isObj(q.factors) && typeof q.priority_score === 'number') &&
    isObj(v.brief) &&
    isStr(v.brief.title) && isStr(v.brief.summary) && isStrList(v.brief.deliverables)
  );
}

function validateRefinePayload(data: unknown): RefineResponse {
  const valid =
    isObj(data) &&
    isList(data.changes, (c) =>
      isStr(c.id) && isOneOf(c.type, ['new', 'modified', 'pending', 'conflicting']) &&
      isStrOrNull(c.requirement_id) && isStrOrNull(c.before) &&
      isStr(c.after) && isStr(c.evidence)) &&
    isAnalysis(data.updated_analysis) &&
    isStrList(data.warnings);

  if (!valid) {
    throw new BriefApiError({
      status: 502,
      title: 'Unexpected refinement response',
      message: 'The server response did not match the expected changes, updated brief and warnings. Your brief was not changed.',
    });
  }

  const response = data as unknown as RefineResponse;
  return {
    changes: response.changes,
    updated_analysis: sanitizeAnalysis(response.updated_analysis),
    warnings: response.warnings,
  };
}

const LEVELS = ['low', 'medium', 'high'];

function validateInsightsPayload(data: unknown): InsightsResponse {
  const valid =
    isObj(data) &&
    isList(data.impacts, (i) =>
      isStr(i.id) && isStr(i.requirement_id) && isStr(i.affected_component) &&
      isStr(i.explanation) && isStr(i.reasoning) && isOneOf(i.level, LEVELS) &&
      isOneOf(i.basis, ['client_stated', 'ai_inferred']) && isStrOrNull(i.evidence)) &&
    isList(data.stress_tests, (t) =>
      isStr(t.id) && isStr(t.description) && isStrList(t.requirement_ids) &&
      isStr(t.what_could_go_wrong) && isStr(t.clarify_or_test) && isOneOf(t.severity, LEVELS)) &&
    isList(data.risks, (r) =>
      isStr(r.id) && isStr(r.description) && isStrList(r.requirement_ids) &&
      isOneOf(r.category, ['confirmed_scope_change', 'potential_scope_expansion', 'inferred_risk']) &&
      isStr(r.explanation) && isStrOrNull(r.evidence) && isStr(r.consequence) &&
      isOneOf(r.severity, LEVELS) && isStr(r.recommended_action)) &&
    isStrList(data.warnings);

  if (!valid) {
    throw new BriefApiError({
      status: 502,
      title: 'Unexpected insights response',
      message: 'The server response did not match the expected insights. Your brief was not changed.',
    });
  }
  return data as unknown as InsightsResponse;
}

export async function getInsights(
  analysis: BriefAnalysis,
  changes: RefinementChange[],
  newNotes: string | null
): Promise<InsightsResponse> {
  if (USE_MOCK) {
    await wait(MOCK_DELAY_MS);
    // Local demo insights: clearly illustrative, not backend-generated findings.
    const changedRequirementIds = changes
      .map((change) => change.requirement_id)
      .filter((id): id is string => Boolean(id));
    const firstRequirementId = changedRequirementIds[0] || analysis.requirements[0]?.id || 'req-1';
    return {
      impacts: [{
        id: 'mock-impact-1',
        requirement_id: firstRequirementId,
        affected_component: 'Related user experience and implementation scope',
        explanation: 'A requirement change may affect connected screens, workflows, acceptance criteria, and implementation estimates.',
        level: 'medium',
        reasoning: 'This is a demonstration insight generated from local sample data. Confirm dependencies with the project team.',
        basis: 'ai_inferred',
        evidence: newNotes,
      }],
      stress_tests: [{
        id: 'mock-stress-1',
        description: 'Check the updated workflow alongside existing requirements.',
        requirement_ids: changedRequirementIds,
        what_could_go_wrong: 'The updated behavior may conflict with an existing workflow or leave an edge case undefined.',
        clarify_or_test: 'Walk through the main success path, an invalid-input path, and a failure/retry path with the client.',
        severity: 'medium',
      }],
      risks: [{
        id: 'mock-risk-1',
        category: 'inferred_risk',
        description: 'Related scope and acceptance criteria may need clarification.',
        requirement_ids: changedRequirementIds,
        explanation: 'A change can introduce work in connected components that is not explicitly described in the meeting notes.',
        evidence: newNotes,
        consequence: 'Effort estimates or delivery expectations could be inaccurate if dependencies remain undefined.',
        severity: 'medium',
        recommended_action: 'Review affected components and agree on acceptance criteria before implementation.',
      }],
      warnings: ['Demo-only mock insights: these are illustrative AI-style examples, not backend analysis or confirmed project requirements.'],
    };
  }

  const endpoint = '/api/brief/insights';
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        analysis: sanitizeAnalysis(analysis),
        changes,
        new_notes: newNotes,
      }),
    });
  } catch {
    throw buildNetworkError(endpoint);
  }

  if (!response.ok) {
    throw new BriefApiError(await parseErrorResponse(response));
  }

  return validateInsightsPayload(await response.json().catch(() => null));
}

export async function analyze(projectRequest: string): Promise<BriefAnalysis> {
  if (USE_MOCK) {
    await wait(MOCK_DELAY_MS);
    return createMockAnalysis(projectRequest);
  }

  const endpoint = '/api/brief/analyze';
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ project_request: projectRequest }),
    });
  } catch {
    throw buildNetworkError(endpoint);
  }

  if (!response.ok) {
    throw new BriefApiError(await parseErrorResponse(response));
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new BriefApiError({
      status: 502,
      title: 'Invalid JSON response',
      message: 'The server returned a response that could not be parsed as JSON.',
    });
  }

  return validateAnalyzePayload(data);
}

export async function refine(
  previousBrief: BriefAnalysis,
  newNotes: string
): Promise<RefineResponse> {
  if (USE_MOCK) {
    await wait(MOCK_DELAY_MS);
    // Still sanitize input so mock mode exercises the exact same contract.
    sanitizeAnalysis(previousBrief);
    return cloneMockRefine();
  }

  const endpoint = '/api/brief/refine';
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        previous_brief: sanitizeAnalysis(previousBrief),
        new_notes: newNotes,
      }),
    });
  } catch {
    throw buildNetworkError(endpoint);
  }

  if (!response.ok) {
    throw new BriefApiError(await parseErrorResponse(response));
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new BriefApiError({
      status: 502,
      title: 'Invalid JSON response',
      message: 'The server returned a response that could not be parsed as JSON.',
    });
  }

  return validateRefinePayload(data);
}

export const analyzeBrief = analyze;
export const refineBrief = refine;

export function formatBriefAsMarkdown(analysis: BriefAnalysis): string {
  const lines: string[] = [];
  const { brief, requirements, questions, ambiguities, missing_information, suggestions } =
    analysis;

  lines.push(`# ${brief.title.trim() || 'Project Brief'}`);
  lines.push('');

  if (brief.summary.trim()) {
    lines.push(brief.summary.trim());
    lines.push('');
  }

  lines.push('## Deliverables');
  if (brief.deliverables.length > 0) {
    brief.deliverables.forEach((item) => lines.push(`- ${item}`));
  } else {
    lines.push('_None listed yet._');
  }
  lines.push('');

  lines.push('## Requirements');
  (['confirmed', 'unclear', 'missing'] as const).forEach((status) => {
    const group = requirements.filter((req) => req.status === status);
    const label = status.charAt(0).toUpperCase() + status.slice(1);
    lines.push(`### ${label} (${group.length})`);
    if (group.length === 0) {
      lines.push('_None._');
    } else {
      group.forEach((req) => {
        lines.push(`- **${req.name}** (\`${req.id}\`)`);
        if (req.evidence) lines.push(`  - Evidence: "${req.evidence}"`);
        if (req.note) lines.push(`  - Note: ${req.note}`);
      });
    }
    lines.push('');
  });

  if (questions.length > 0) {
    lines.push('## Clarification Questions');
    questions.forEach((q, idx) => {
      lines.push(
        `${idx + 1}. **${q.text}** — Priority ${q.priority_score}/5 (team's weighted heuristic)`
      );
      lines.push(`   - Reason: ${q.reason}`);
      lines.push(
        `   - Factors: functional ${q.factors.functional}, cost ${q.factors.cost}, dependency ${q.factors.dependency}, rework ${q.factors.rework}`
      );
    });
    lines.push('');
  }

  if (ambiguities.length > 0) {
    lines.push('## Ambiguities');
    ambiguities.forEach((item) => lines.push(`- ${item}`));
    lines.push('');
  }

  if (missing_information.length > 0) {
    lines.push('## Missing Information');
    missing_information.forEach((item) => lines.push(`- ${item}`));
    lines.push('');
  }

  if (suggestions.length > 0) {
    lines.push('## Optional Suggestions (Not Requirements)');
    suggestions.forEach((item) => lines.push(`- ${item}`));
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}
