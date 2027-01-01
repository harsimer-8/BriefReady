export type RequirementStatus = 'confirmed' | 'unclear' | 'missing';

export interface Requirement {
  id: string;
  name: string;
  status: RequirementStatus;
  evidence: string | null;
  note: string | null;
}

export interface QuestionFactors {
  functional: number;
  cost: number;
  dependency: number;
  rework: number;
}

export interface ClarificationQuestion {
  id: string;
  text: string;
  reason: string;
  requirement_id: string | null;
  factors: QuestionFactors;
  priority_score: number;
}

export interface ProjectBrief {
  title: string;
  summary: string;
  deliverables: string[];
}

export interface BriefAnalysis {
  requirements: Requirement[];
  ambiguities: string[];
  missing_information: string[];
  suggestions: string[];
  questions: ClarificationQuestion[];
  brief: ProjectBrief;
}

export type ChangeType = 'new' | 'modified' | 'pending' | 'conflicting';

export interface RefinementChange {
  id: string;
  type: ChangeType;
  requirement_id: string | null;
  before: string | null;
  after: string;
  evidence: string;
}

export interface RefineResponse {
  changes: RefinementChange[];
  updated_analysis: BriefAnalysis;
  warnings: string[];
}

export type Level = 'low' | 'medium' | 'high';

export interface Impact {
  id: string;
  requirement_id: string;
  affected_component: string;
  explanation: string;
  level: Level;
  reasoning: string;
  basis: 'client_stated' | 'ai_inferred';
  evidence: string | null;
}

export interface StressScenario {
  id: string;
  description: string;
  requirement_ids: string[];
  what_could_go_wrong: string;
  clarify_or_test: string;
  severity: Level;
}

export interface Risk {
  id: string;
  category: 'confirmed_scope_change' | 'potential_scope_expansion' | 'inferred_risk';
  description: string;
  requirement_ids: string[];
  explanation: string;
  evidence: string | null;
  consequence: string;
  severity: Level;
  recommended_action: string;
}

export interface InsightsResponse {
  impacts: Impact[];
  stress_tests: StressScenario[];
  risks: Risk[];
  warnings: string[];
}

export interface ApiErrorInfo {
  status: number | null;
  title: string;
  message: string;
  details?: string[];
}
